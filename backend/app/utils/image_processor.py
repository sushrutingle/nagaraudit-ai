from PIL import Image
import io
from app.core.config import settings
from app.core.logging import logger


def preprocess_image(image_bytes: bytes, max_width: int = None, max_height: int = None, quality: int = None) -> bytes:
    max_width = max_width or settings.MAX_IMAGE_WIDTH
    max_height = max_height or settings.MAX_IMAGE_HEIGHT
    quality = quality or settings.IMAGE_QUALITY

    img = Image.open(io.BytesIO(image_bytes))
    img = img.convert("RGB")

    if img.width > max_width or img.height > max_height:
        img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)

    output = io.BytesIO()
    img.save(output, format="JPEG", quality=quality, optimize=True)
    return output.getvalue()


def validate_image(image_bytes: bytes) -> bool:
    try:
        img = Image.open(io.BytesIO(image_bytes))
        img.verify()
        return True
    except Exception as e:
        logger.warning(f"Invalid image: {str(e)}")
        return False