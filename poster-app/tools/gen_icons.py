"""
アプリアイコンを生成する。
配色はダッシュボードの --blue / --white に合わせる（CSSの値と一致させること）。
地図のピンに見立てた図形にして、ポスター管理アプリであることが分かるようにする。
"""
from PIL import Image, ImageDraw
import math
import os

BLUE = (0, 83, 163)       # --blue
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


SIZES = {
    "icon-512.png": 512,
    "icon-192.png": 192,
    "apple-touch-icon.png": 180,
    "favicon-32.png": 32,
    "favicon-16.png": 16,
}

for filename, size in SIZES.items():
    icon = draw_icon(size)
    icon.save(os.path.join(OUT_DIR, filename))
    print(f"書き出し: {filename} ({size}x{size})")
