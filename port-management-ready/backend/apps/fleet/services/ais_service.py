"""External AIS integration. Demo positions are never a silent fallback."""
import random
import requests
from django.conf import settings


def fetch_position_from_ais(mmsi):
    if not mmsi:
        return None
    mode = settings.AIS_MODE.lower()
    if mode == 'demo':
        return {'latitude': round(36.8 + random.uniform(-0.02,0.02), 6),
                'longitude': round(10.3 + random.uniform(-0.02,0.02), 6),
                'speed': round(random.uniform(10,18), 1),
                'heading': round(random.uniform(0,360), 1)}
    if mode != 'live' or not settings.AIS_API_KEY or not settings.AIS_API_URL:
        return None
    # Contract assumes {lat, lon, speed_knots, course}; map to your real AIS provider if different.
    url = settings.AIS_API_URL.rstrip('/') + f'/{mmsi}/position'
    try:
        response = requests.get(url, headers={'Authorization': f'Bearer {settings.AIS_API_KEY}'}, timeout=10)
        response.raise_for_status()
        data = response.json()
        return {'latitude': float(data['lat']), 'longitude': float(data['lon']),
                'speed': float(data.get('speed_knots') or 0),
                'heading': float(data.get('course') or 0)}
    except (requests.RequestException, KeyError, ValueError, TypeError):
        return None
