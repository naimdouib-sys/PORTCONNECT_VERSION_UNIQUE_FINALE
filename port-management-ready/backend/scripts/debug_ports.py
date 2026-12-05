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
employee = User.objects.get(username='employee')
emp_tok = AccessToken.for_user(employee)
emp_headers = {'HTTP_AUTHORIZATION': f'Bearer {str(emp_tok)}', 'HTTP_HOST': 'localhost'}

admin = User.objects.get(username='admin')
admin_tok = AccessToken.for_user(admin)
admin_headers = {'HTTP_AUTHORIZATION': f'Bearer {str(admin_tok)}', 'HTTP_HOST': 'localhost'}

payload = {'name': 'ShellPortTest', 'country': 'Testland'}

print('Attempt create as employee')
resp = c.post('/api/companies/ports/', payload, content_type='application/json', **emp_headers)
print('status', resp.status_code)
try:
    print(resp.json())
except Exception:
    print(resp.content)

print('\nAttempt create as admin')
resp2 = c.post('/api/companies/ports/', payload, content_type='application/json', **admin_headers)
print('status', resp2.status_code)
try:
    print(resp2.json())
except Exception:
    print(resp2.content)
