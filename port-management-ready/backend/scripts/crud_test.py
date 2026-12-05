import os
import sys
import django
from django.utils import timezone
import random

# Setup Django
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework_simplejwt.tokens import AccessToken
from django.test import Client
from apps.accounts.models import User

# Utility
def client_for(username):
    u = User.objects.get(username=username)
    tok = AccessToken.for_user(u)
    c = Client()
    headers = {'HTTP_AUTHORIZATION': f'Bearer {str(tok)}', 'HTTP_HOST': 'localhost'}
    return c, headers, u

# Gather existing ids
from apps.companies.models import Company, Agency, Port
from apps.partners.models import Owner, ShippingCompany
from apps.fleet.models import Boat
from apps.accounts.models import Role

ids = {}
company = Company.objects.first()
ids['company'] = company.id if company else None
agency = Agency.objects.first()
ids['agency'] = agency.id if agency else None
port = Port.objects.first()
ids['port'] = port.id if port else None
owner = Owner.objects.first()
ids['owner'] = owner.id if owner else None
shipping = ShippingCompany.objects.first()
ids['shipping_company'] = shipping.id if shipping else None
boat = Boat.objects.first()
ids['boat'] = boat.id if boat else None
role = Role.objects.first()
ids['role'] = role.id if role else None

print('Collected ids:', ids)

resources = [
    {
        'key': 'company',
        'url': '/api/companies/companies/',
        'create': lambda ids: {'name': f'TestCo_{random.randint(1000,9999)}'}
    },
    {
        'key': 'agency',
        'url': '/api/companies/agencies/',
        'create': lambda ids: {'company': ids.get('company'), 'name': f'TestAgency_{random.randint(1000,9999)}', 'city': 'TestCity'}
    },
    {
        'key': 'port',
        'url': '/api/companies/ports/',
        'create': lambda ids: {'name': f'TestPort_{random.randint(1000,9999)}', 'country': 'Testland'}
    },
    {
        'key': 'portposition',
        'url': '/api/companies/port-positions/',
        'create': lambda ids: {'port': ids.get('port'), 'name': f'Pos_{random.randint(1000,9999)}', 'latitude': '10.0', 'longitude': '20.0'}
    },
    {
        'key': 'owner',
        'url': '/api/partners/owners/',
        'create': lambda ids: {'name': f'TestOwner_{random.randint(1000,9999)}'}
    },
    {
        'key': 'shipping',
        'url': '/api/partners/shipping-companies/',
        'create': lambda ids: {'company': ids.get('company'), 'name': f'TestShip_{random.randint(1000,9999)}'}
    },
    {
        'key': 'boat',
        'url': '/api/fleet/boats/',
        'create': lambda ids: {'imo': f'IMO{random.randint(100000,999999)}', 'name': f'TestBoat_{random.randint(1000,9999)}'}
    },
    {
        'key': 'user',
        'url': '/api/accounts/users/',
        'create': lambda ids: {'username': f'testuser_{random.randint(1000,9999)}', 'email': f'test{random.randint(1000,9999)}@example.com', 'first_name': 'Test', 'last_name': 'User', 'password': 'Password123', 'role': ids.get('role')}
    }
]

roles_to_test = ['employee', 'admin']

results = {}

for username in roles_to_test:
    print('\n=== Testing as', username, '===')
    c, headers, user = client_for(username)
    results[username] = {}
    for r in resources:
        key = r['key']
        url = r['url']
        results[username][key] = {'list': None, 'create': None, 'get': None, 'patch': None, 'delete': None}
        try:
            resp = c.get(url, **headers)
            results[username][key]['list'] = resp.status_code
            print(username, key, 'LIST', resp.status_code)
        except Exception as e:
            results[username][key]['list'] = f'error: {e}'
            print('error', e)

        # try create
        payload = None
        try:
            payload = r['create'](ids)
        except Exception:
            payload = None
        if payload is None:
            results[username][key]['create'] = 'skipped'
        else:
            resp = c.post(url, payload, content_type='application/json', **headers)
            results[username][key]['create'] = resp.status_code
            print(username, key, 'CREATE', resp.status_code, resp.content[:200])
            if resp.status_code in (200,201):
                obj = resp.json()
                obj_id = obj.get('id')
                # get detail
                dresp = c.get(f"{url}{obj_id}/", **headers)
                results[username][key]['get'] = dresp.status_code
                print(username, key, 'GET', dresp.status_code)
                # patch
                patch_payload = {}
                if key == 'company':
                    patch_payload = {'phone': '000-000'}
                elif key == 'agency':
                    patch_payload = {'city': 'PatchedCity'}
                elif key == 'port':
                    patch_payload = {'country': 'PatchedLand'}
                elif key == 'portposition':
                    patch_payload = {'name': 'PatchedPos'}
                elif key == 'owner':
                    patch_payload = {'phone': '123'}
                elif key == 'shipping':
                    patch_payload = {'country': 'PatchedCountry'}
                elif key == 'boat':
                    patch_payload = {'name': 'PatchedBoat'}
                elif key == 'user':
                    patch_payload = {'first_name': 'PatchedFirst'}
                if patch_payload:
                    presp = c.patch(f"{url}{obj_id}/", patch_payload, content_type='application/json', **headers)
                    results[username][key]['patch'] = presp.status_code
                    print(username, key, 'PATCH', presp.status_code)
                # delete
                d = c.delete(f"{url}{obj_id}/", **headers)
                results[username][key]['delete'] = d.status_code
                print(username, key, 'DELETE', d.status_code)
            else:
                # Try to parse errors
                try:
                    print('create errors', resp.json())
                except Exception:
                    pass

# Print summary
print('\n=== SUMMARY ===')
for user, data in results.items():
    print('\n--', user, '--')
    for key, ops in data.items():
        print(key, ops)

print('\nDone')
