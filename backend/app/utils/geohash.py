import pygeohash as pgh
from app.core.config import settings


def encode_geohash(lat: float, lng: float, precision: int = 7) -> str:
    return pgh.encode(lat, lng, precision)


def decode_geohash(geohash: str) -> tuple:
    return pgh.decode(geohash)


def get_geohash_prefix(geohash: str, prefix_length: int = 5) -> str:
    return geohash[:prefix_length]


def is_within_radius(lat1: float, lng1: float, lat2: float, lng2: float, radius_meters: int = 50) -> bool:
    from math import radians, cos, sin, asin, sqrt
    lat1, lng1, lat2, lng2 = map(radians, [lat1, lng1, lat2, lng2])
    dlng = lng2 - lng1
    dlat = lat2 - lat1
    a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlng / 2) ** 2
    c = 2 * asin(sqrt(a))
    r = 6371000
    return c * r <= radius_meters