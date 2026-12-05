"""Dedicated isolated SQLite settings for offline smoke checks; never used by Compose."""
from .settings import *  # noqa
INSTALLED_APPS = [app for app in INSTALLED_APPS if app != 'daphne']
DATABASES = {'default': {'ENGINE': 'django.db.backends.sqlite3', 'NAME': ':memory:'}}
CACHES = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}}
CHANNEL_LAYERS = {'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}}
PASSWORD_HASHERS = ['django.contrib.auth.hashers.MD5PasswordHasher']
