"""Access-control regression checks for high-impact endpoints."""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.accounts.models import Role, Permission
from apps.cargo.models import Cargo


class SecurityEndpointsTest(TestCase):
    def setUp(self):
        self.tracking_role = Role.objects.create(name='Responsable Tracking')
        self.tracking_role.permissions.add(Permission.objects.create(name='Voir tracking', codename='view_tracking'))
        self.employee = get_user_model().objects.create_user(username='test-employee', password='ValidPass$123')
        self.tracker = get_user_model().objects.create_user(username='test-tracker', password='ValidPass$123', role=self.tracking_role)
        self.client = APIClient()
        self.cargo = Cargo.objects.create(reference='SECURITY-CARGO', total_weight=123)

    def test_anonymous_cannot_download_documents(self):
        response = self.client.get('/api/monitoring/documents/1/download/')
        self.assertEqual(response.status_code, 401)

    def test_authenticated_without_role_cannot_delete_cargo(self):
        self.client.force_authenticate(self.employee)
        response = self.client.delete(f'/api/cargo/cargos/{self.cargo.pk}/')
        self.assertEqual(response.status_code, 403)
        self.assertTrue(Cargo.objects.filter(pk=self.cargo.pk).exists())

    def test_tracking_ticket_requires_tracking_role(self):
        self.client.force_authenticate(self.employee)
        response = self.client.post('/api/fleet/boats/tracking-ticket/')
        self.assertEqual(response.status_code, 403)
        self.client.force_authenticate(self.tracker)
        response = self.client.post('/api/fleet/boats/tracking-ticket/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('ticket'))
        self.assertEqual(response.data['expires_in'], 45)
