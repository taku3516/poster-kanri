// バックアップ（JSON）の書き出しのテスト。
// 統合アプリ「活動ログ」が取り込む形式なので、項目名を変えると引き継げなくなる。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPosterBackup, countPosters, backupFileName } from '../public/js/backup.js';
import { createLocalDb, LOCAL_UID } from '../public/js/local-db.js';
import { createMemoryStorage } from './memory-storage.js';

const now = new Date(2026, 11, 5, 8, 30);

test('保管済みを含む全候補者の台帳が入る', async () => {
  const db = createLocalDb(createMemoryStorage());
  const a = await db.createCandidate(LOCAL_UID, '山田太郎');
  const b = await db.createCandidate(LOCAL_UID, '鈴木花子');
  await db.createPostersBulk(LOCAL_UID, a, [{ no: 1, address: '品川区1' }, { no: 2 }]);
  const archivedPosterId = await db.createPoster(LOCAL_UID, b, { no: 1 });
  await db.archiveCandidate(LOCAL_UID, b);

  const backup = await buildPosterBackup(db, LOCAL_UID, now);

  assert.equal(backup.format, 'poster-kanri-backup');
  assert.equal(backup.version, 1);
  assert.equal(backup.exportedAt, now.toISOString());
  assert.equal(backup.candidates.length, 2);
  const archived = backup.candidates.find((c) => c.name === '鈴木花子');
  assert.equal(archived.archived, true);
  assert.deepEqual(archived.posters.map((p) => p.id), [archivedPosterId]);
  assert.ok(backup.candidates[0].columns.length > 0, '列の定義も入る');
  assert.equal(countPosters(backup), 3);
});

test('保存のたびに付く項目は外し、ほかの値は残す', async () => {
  // Firestore の日時はそのままではファイルに書けないため外す
  const poster = { id: 'p1', no: 1, extra: { memo: 'あ' }, createdAt: {}, updatedAt: {}, updatedBy: 'u' };
  const db = {
    listCandidates: async () => [{ id: 'a', name: '山田太郎', columns: [] }],
    listPosters: async () => [poster],
  };

  const backup = await buildPosterBackup(db, 'u', now);

  assert.deepEqual(backup.candidates[0].posters, [{ id: 'p1', no: 1, extra: { memo: 'あ' } }]);
  assert.equal(poster.updatedBy, 'u', '元のデータは変えない');
});

test('候補者が無ければ空の控えになる', async () => {
  const backup = await buildPosterBackup(createLocalDb(createMemoryStorage()), LOCAL_UID, now);
  assert.deepEqual(backup.candidates, []);
  assert.equal(countPosters(backup), 0);
});

test('読み出しに失敗したら、欠けた控えを作らずに失敗を伝える', async () => {
  const db = {
    listCandidates: async () => [{ id: 'a', name: '山田太郎' }],
    listPosters: async () => { throw new Error('読み込めません'); },
  };
  await assert.rejects(buildPosterBackup(db, 'u', now), /読み込めません/);
});

test('ファイル名の日付は端末の現地時刻で付ける', () => {
  assert.equal(backupFileName(now), 'poster-kanri-backup-2026-12-05.json');
});
