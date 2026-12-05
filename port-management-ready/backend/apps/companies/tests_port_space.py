from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User, Role, Permission
from apps.companies.models import Port
from apps.operations.models import Dock

class PortSpaceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='coord_portspace', password='TestStrong@812')
        self.role = Role.objects.create(name='Coordinateur Opérations')
        self.user.role = self.role
        self.user.save(update_fields=['role'])
        self.api = APIClient()
        self.api.force_authenticate(self.user)
        self.port = Port.objects.create(name='Port Test', country='Tunisie')
        Dock.objects.create(port=self.port, number='Q1', status='occupied', capacity=100)
        Dock.objects.create(port=self.port, number='Q2', status='available', capacity=200)

    def test_deny_without_view_docks(self):
        response = self.api.get('/api/operations/port-space/')
        self.assertEqual(response.status_code, 403)

    def test_returns_accurate_dock_count_and_occupancy(self):
        permission = Permission.objects.create(name='Voir les quais', codename='view_docks')
        self.role.permissions.add(permission)
        response = self.api.get('/api/operations/port-space/')
        self.assertEqual(response.status_code, 200)
        row = response.data[0]
        self.assertEqual(row['total_docks'], 2)
        self.assertEqual(row['occupied_docks'], 1)
        self.assertEqual(row['available_docks'], 1)
        self.assertEqual(row['usage_percent'], 50.0)
        self.assertEqual(row['total_capacity'], 300.0)
