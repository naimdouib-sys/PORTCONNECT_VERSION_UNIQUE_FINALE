import math
from datetime import timedelta
from django.utils import timezone


def haversine_distance_km(lat1, lon1, lat2, lon2):
    """Distance à vol d'oiseau entre deux points GPS (formule de Haversine)."""
    R = 6371  # rayon de la Terre en km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def estimate_arrival(current_lat, current_lon, dest_lat, dest_lon, speed_knots):
    """Retourne (distance_restante_km, eta_datetime) ou (None, None) si données insuffisantes."""
    if None in (current_lat, current_lon, dest_lat, dest_lon):
        return None, None

    current_lat, current_lon, dest_lat, dest_lon = map(float, (current_lat, current_lon, dest_lat, dest_lon))
    speed_knots = float(speed_knots) if speed_knots is not None else None
    distance_km = haversine_distance_km(current_lat, current_lon, dest_lat, dest_lon)

    if not speed_knots or speed_knots <= 0:
        return round(distance_km, 1), None

    speed_kmh = speed_knots * 1.852  # conversion nœuds -> km/h
    hours_remaining = distance_km / speed_kmh
    eta = timezone.now() + timedelta(hours=hours_remaining)

    return round(distance_km, 1), eta