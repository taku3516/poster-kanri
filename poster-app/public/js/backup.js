// 全台帳のバックアップ（JSON）を作る。
// 統合アプリ「活動ログ」が読み込む形式なので、項目名は変えないこと。

const BACKUP_FORMAT = 'poster-kanri-backup';

/**
 * @typedef {{format: string, version: number, exportedAt: string, candidates: Record<string, *>[]}} PosterBackup
 */

/**
 * 保存のたびに付く項目を外す。
 * Firestore の日時は専用の型で、そのままではファイルに正しく書けない。
 * @param {Record<string, *>} poster
 * @returns {Record<string, *>}
 */
function strip(poster) {
  const { createdAt, updatedAt, updatedBy, ...rest } = poster;
  return rest;
}

/**
 * 全候補者の台帳を1つの控えにまとめる。保管済みも含める。
 * 途中で読み出しに失敗したら、欠けた控えを作らずにそのまま失敗させる。
 * @param {*} db local-db.js または db.js と同じ関数の並び
 * @param {string} uid
 * @param {Date} [now]
 * @returns {Promise<PosterBackup>}
 */
export async function buildPosterBackup(db, uid, now = new Date()) {
  const candidates = [];
  for (const candidate of await db.listCandidates(uid, { includeArchived: true })) {
    const posters = await db.listPosters(uid, candidate.id);
    candidates.push({ ...candidate, posters: posters.map(strip) });
  }
  return { format: BACKUP_FORMAT, version: 1, exportedAt: now.toISOString(), candidates };
}

/**
 * 控えに入っている掲示場所の数。
 * @param {PosterBackup} backup
 * @returns {number}
 */
export function countPosters(backup) {
  return backup.candidates.reduce((total, candidate) => total + candidate.posters.length, 0);
}

/**
 * 保存するファイルの名前。日付は端末の現地時刻で付ける。
 * @param {Date} [now]
 * @returns {string}
 */
export function backupFileName(now = new Date()) {
  /** @param {number} value @returns {string} */
  const pad = (value) => String(value).padStart(2, '0');
  return BACKUP_FORMAT + '-' + now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + '.json';
}
