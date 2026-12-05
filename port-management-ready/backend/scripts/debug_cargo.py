import os
import sys
import django

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework_simplejwt.tokens import AccessToken
from django.test import Client
from apps.accounts.models import User

c = Client()
admin = User.objects.get(username='admin')
admin_tok = AccessToken.for_user(admin)
admin_headers = {'HTTP_AUTHORIZATION': f'Bearer {str(admin_tok)}', 'HTTP_HOST': 'localhost'}

# Try GET cargos 2 and 3
for cid in [2,3]:
    r = c.get(f'/api/cargo/cargos/{cid}/', **admin_headers)
    print('\nGET cargo', cid, 'status', r.status_code)
    try:
        print(r.json())
    except Exception:
        print('no json')

# Try PATCH cargo 2 with a minimal patch
patch_payload = {'status': 'in_transit'}
r2 = c.patch('/api/cargo/cargos/2/', patch_payload, content_type='application/json', **admin_headers)
print('\nPATCH cargo 2 status', r2.status_code)
try:
    print(r2.json())
except Exception:
    print('no json')

# Try POST new cargo (admin)
post_payload = {'client': 1, 'reference': f'REF_TEST_{os.getpid()}', 'total_weight': '100.0'}
r3 = c.post('/api/cargo/cargos/', post_payload, content_type='application/json', **admin_headers)
print('\nPOST cargo status', r3.status_code)
try:
    print(r3.json())
except Exception:
    print('no json')
