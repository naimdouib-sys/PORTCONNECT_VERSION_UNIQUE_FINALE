"""Settings for QA tests only. Always uses Django's separate test database.
Isolates media/static/cache and does not send emails.
"""
from .settings import *  # noqa: F403
from pathlib import Path

MEDIA_ROOT = Path('/tmp/port_management_test_media')
STATIC_ROOT = Path('/tmp/port_management_test_static')
CACHES = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}}
CHANNEL_LAYERS = {'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}}
EMAIL_BACKEND = 'django.core.mail.backends.locmem.EmailBackend'
