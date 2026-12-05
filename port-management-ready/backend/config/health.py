from django.db import connection
from django.core.cache import cache
from django.http import JsonResponse


def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
        cache.set('healthcheck', 'ok', timeout=15)
        if cache.get('healthcheck') != 'ok':
            raise RuntimeError('Redis unavailable')
    except Exception:
        return JsonResponse({'status': 'unavailable'}, status=503)
    return JsonResponse({'status': 'ok'})
