"""
アプリアイコンを生成する。
地図のピンに見立てた図形にして、ポスター管理アプリであることが分かるようにする。

色はアプリ内の配色（--blue #0053a3、デジタル庁ガイドブック準拠）とは別で、
ホーム画面に並ぶ自作アプリ群のアイコンの青（#0117c1）に合わせている。
ホーム画面上で見た目をそろえるのが目的なので、ここだけ値が違う。
"""
from PIL import Image, ImageDraw
import math
import os

BLUE = (1, 23, 193)       # ホーム画面の他アプリに合わせた青
WHITE = (255, 255, 255)

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "icons")
os.makedirs(OUT_DIR, exist_ok=True)


def draw_icon(size: int) -> Image.Image:
    """ピン（地図マーカー）の中に紙（ポスター）が刺さっている図形を描く。"""
    img = Image.new("RGB", (size, size), BLUE)
    draw = ImageDraw.Draw(img)

    cx = size / 2
    # ピン（涙滴形）: 円 + 三角の先端
    pin_r = size * 0.23
    pin_cy = size * 0.40          # 円の中心のY座標
    tip_y = size * 0.78           # ピンの先端

    # 円部分
    draw.ellipse(
        [cx - pin_r, pin_cy - pin_r, cx + pin_r, pin_cy + pin_r],
        fill=WHITE,
    )
    # 先端の三角（円と滑らかに繋がる位置から描く）
    side_y = pin_cy + pin_r * 0.62
    side_dx = pin_r * 0.78
    draw.polygon(
        [
            (cx - side_dx, side_y),
            (cx + side_dx, side_y),
            (cx, tip_y),
        ],
        fill=WHITE,
    )

    # ピンの穴（ポスターの掲示物を表す小さな四角）を青で抜く
    rect_w = pin_r * 0.95
    rect_h = pin_r * 1.15
    draw.rounded_rectangle(
        [cx - rect_w / 2, pin_cy - rect_h / 2, cx + rect_w / 2, pin_cy + rect_h / 2],
        radius=size * 0.02,
        fill=BLUE,
    )

    return img


#   iOSはホーム画面の用のアイコンを「そのURLの画像」として端末に強く
#   キャッシュする。ホーム画面から消して登録し直しても、同じURLなら
#   古い画像が残ることがある。色を直すたびにファイル名を変えて、
#   確実に新しい画像を取りに行かせる（-v2 はその版）。
SIZES = {
    "icon-512-v2.png": 512,
    "icon-192-v2.png": 192,
    "apple-touch-icon-v2.png": 180,
    "favicon-32-v2.png": 32,
    "favicon-16-v2.png": 16,
}

for filename, size in SIZES.items():
    icon = draw_icon(size)
    icon.save(os.path.join(OUT_DIR, filename))
    print(f"書き出し: {filename} ({size}x{size})")
