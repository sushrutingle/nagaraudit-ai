import os
import random
from PIL import Image, ImageDraw, ImageFont
import io

OUTPUT_DIR = "frontend/public/assets/sample-photos"
BEFORE_DIR = os.path.join(OUTPUT_DIR, "before")
AFTER_DIR = os.path.join(OUTPUT_DIR, "after")

os.makedirs(BEFORE_DIR, exist_ok=True)
os.makedirs(AFTER_DIR, exist_ok=True)


def create_road_image(has_pothole=True, width=640, height=480):
    img = Image.new("RGB", (width, height), color=(120, 120, 120))
    draw = ImageDraw.Draw(img)

    draw.rectangle([0, height * 2 // 3, width, height], fill=(80, 80, 80))

    if has_pothole:
        pothole_x = random.randint(width // 4, 3 * width // 4)
        pothole_y = random.randint(height // 2, 2 * height // 3)
        pothole_r = random.randint(30, 80)
        draw.ellipse(
            [pothole_x - pothole_r, pothole_y - pothole_r // 2, pothole_x + pothole_r, pothole_y + pothole_r // 2],
            fill=(60, 60, 60),
        )
        draw.ellipse(
            [pothole_x - pothole_r + 5, pothole_y - pothole_r // 2 + 5, pothole_x + pothole_r - 5, pothole_y + pothole_r // 2 - 5],
            fill=(40, 40, 40),
        )
    else:
        rect_x = random.randint(width // 4, 3 * width // 4)
        rect_y = random.randint(height // 2, 2 * height // 3)
        draw.rectangle([rect_x - 40, rect_y - 20, rect_x + 40, rect_y + 20], fill=(100, 100, 100))

    return img


def generate_photo_pairs(count=20):
    for i in range(count):
        before = create_road_image(has_pothole=True)
        after_success = create_road_image(has_pothole=False)
        after_partial = create_road_image(has_pothole=True)

        before.save(os.path.join(BEFORE_DIR, f"pair_{i + 1:03d}_before.jpg"), quality=85)
        after_success.save(os.path.join(AFTER_DIR, f"pair_{i + 1:03d}_after_success.jpg"), quality=85)
        after_partial.save(os.path.join(AFTER_DIR, f"pair_{i + 1:03d}_after_partial.jpg"), quality=85)

    print(f"Generated {count} photo pairs in {OUTPUT_DIR}")


if __name__ == "__main__":
    generate_photo_pairs(20)