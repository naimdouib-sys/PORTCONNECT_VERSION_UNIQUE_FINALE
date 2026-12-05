import os
import django

import sys
# Ensure project root (backend) is on sys.path so `config` module is importable
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.monitoring.models import AuditLog
from apps.fleet.models import Boat
from apps.accounts.models import User
from rest_framework_simplejwt.tokens import AccessToken
from django.test import Client

print('audit before', AuditLog.objects.count())
try:
    u = User.objects.get(username='employee')
except User.DoesNotExist:
    print('employee user not found')
    raise SystemExit(1)

tok = AccessToken.for_user(u)
client = Client()
headers = {'HTTP_AUTHORIZATION': f'Bearer {str(tok)}', 'HTTP_HOST': 'localhost'}

b = Boat.objects.first()
print('boat', b and b.id)
if b is not None:
    r = client.delete(f'/api/fleet/boats/{b.id}/', **headers)
    print('delete status', r.status_code)
    print('audit after', AuditLog.objects.count())
else:
    print('no boats to delete')

print('\n-- now try as admin user --')
try:
    admin = User.objects.get(username='admin')
except User.DoesNotExist:
    print('admin user not found')
    raise SystemExit(1)
admin_tok = AccessToken.for_user(admin)
admin_client = Client()
admin_headers = {'HTTP_AUTHORIZATION': f'Bearer {str(admin_tok)}', 'HTTP_HOST': 'localhost'}
print('audit before admin', AuditLog.objects.count())
if b is not None:
    r2 = admin_client.delete(f'/api/fleet/boats/{b.id}/', **admin_headers)
    print('admin delete status', r2.status_code)
    print('audit after admin', AuditLog.objects.count())
else:
    print('no boats to delete for admin')

print('\nlast 6 audit entries:')
for a in AuditLog.objects.select_related('user').all().order_by('-created_at')[:6]:
     print(a.created_at, a.user and a.user.username, a.action, a.entity, a.ip_address)
