from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.cargo.models import Container

class DashboardContainersTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(username='dashboard_admin', password='StrongPwd@512')
        self.api = APIClient()
        self.api.force_authenticate(self.admin)

    def test_create_and_remove_are_persistent(self):
        data = {'vessel': 'Test Vessel', 'cargo': 'Machinery', 'bay': 'A12', 'status': 'À quai'}
        created = self.api.post('/api/accounts/dashboard-containers/', data, format='json')
        self.assertEqual(created.status_code, 201)
        self.assertEqual(Container.objects.count(), 1)
        container = Container.objects.first()
        self.assertEqual(container.storage_bay, 'A12')
        result = self.api.get('/api/accounts/admin-stats/')
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.data['containers_count'], 1)
        removed = self.api.delete(f'/api/accounts/dashboard-containers/{container.pk}/')
        self.assertEqual(removed.status_code, 204)
        self.assertEqual(Container.objects.count(), 0)
