import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.urls import reverse
import json

User = get_user_model()
user = User.objects.first()
print(f"User: pk={user.pk}, email={user.email}")

uidb64 = urlsafe_base64_encode(force_bytes(user.pk))
token = PasswordResetTokenGenerator().make_token(user)
print(f"uidb64={uidb64}")
print(f"token={token}")

url = reverse("password_reset_confirm")
print(f"URL: {url}")

c = Client()
response = c.post(
    url,
    json.dumps({"uidb64": uidb64, "token": token, "new_password": "NewPass123!"}),
    content_type="application/json",
)

print(f"Status: {response.status_code}")
content_type = response.get("Content-Type", "N/A")
print(f"Content-Type: {content_type}")

if response.status_code == 200:
    data = json.loads(response.content)
    print(f"Success: {data}")
else:
    content_str = response.content.decode()
    print(f"Response (first 800 chars): {content_str[:800]}")
