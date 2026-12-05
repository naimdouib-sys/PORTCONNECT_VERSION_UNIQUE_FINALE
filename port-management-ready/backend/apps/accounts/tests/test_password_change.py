from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User

class PasswordChangeTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_superuser(username='admin_test', password='OldStrongPwd@146')
        self.api = APIClient()
        self.api.force_authenticate(self.user)

    def test_wrong_old_password_is_rejected(self):
        response = self.api.post('/api/accounts/change-password/', {
            'current_password': 'WrongOldPWD@14', 'new_password': 'NewStrongPwd@518',
        }, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertTrue(self.user.check_password('OldStrongPwd@146'))

    def test_password_change_succeeds_and_updates_hash(self):
        response = self.api.post('/api/accounts/change-password/', {
            'current_password': 'OldStrongPwd@146', 'new_password': 'NewStrongPwd@518',
        }, format='json')
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('NewStrongPwd@518'))
