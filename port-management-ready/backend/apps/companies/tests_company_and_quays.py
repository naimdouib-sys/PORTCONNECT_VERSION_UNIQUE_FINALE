from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.companies.models import Company, Port


class CompanySettingsPersistenceTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(username='admin_societe', password='SecureTestPass@815')
        self.client = APIClient()
        self.client.force_authenticate(self.admin)

    def test_patch_then_get_persists_without_emptying_fields(self):
        url = '/api/companies/current/'
        first = self.client.get(url)
        self.assertEqual(first.status_code, 200)
        self.assertEqual(Company.objects.count(), 1)
        updated = self.client.patch(url, {
            'name': 'Maritime Tunis', 'address': 'Sfax, Tunisie',
            'phone': '+216 12345678', 'email': 'hello@example.org',
        }, format='multipart')
        self.assertEqual(updated.status_code, 200, updated.data)
        self.assertEqual(updated.data['name'], 'Maritime Tunis')
        fresh = self.client.get(url)
        self.assertEqual(fresh.status_code, 200)
        self.assertEqual(fresh.data['address'], 'Sfax, Tunisie')
        self.assertEqual(fresh.data['phone'], '+216 12345678')
        self.assertEqual(fresh.data['email'], 'hello@example.org')
        self.assertEqual(Company.objects.count(), 1)

    def test_employee_cannot_change_company_details(self):
        employee = User.objects.create_user(username='employee_societe', password='SecureTestPass@815')
        self.client.force_authenticate(employee)
        response = self.client.patch('/api/companies/current/', {'name': 'TENTATIVE'}, format='json')
        self.assertEqual(response.status_code, 403)
        self.assertFalse(Company.objects.filter(name='TENTATIVE').exists())


class VerifiedQuaysTests(TestCase):
    def test_import_official_counts_without_creating_fake_operational_docks(self):
        from apps.operations.models import Dock
        for name, count in (
            ('bizerte', 12), ('port sfax', 15), ('port sousse', 7),
            ('Port de La Goulette', 10), ('Port de Radès', 11),
        ):
            Port.objects.create(name=name, country='Tunisie')
        Port.objects.create(name='Port de Barcelone', country='Espagne')
        call_command('seed_verified_quays', verbosity=0)
        for name, count in (
            ('bizerte', 12), ('port sfax', 15), ('port sousse', 7),
            ('Port de La Goulette', 10), ('Port de Radès', 11),
        ):
            port = Port.objects.get(name=name)
            self.assertEqual(port.reference_berth_count, count)
            self.assertIn('transport.tn', port.reference_berth_source)
        self.assertIsNone(Port.objects.get(name='Port de Barcelone').reference_berth_count)
        self.assertEqual(Dock.objects.count(), 0)

    def test_reseed_does_not_override_custom_reference(self):
        port = Port.objects.create(name='port sfax', country='Tunisie', reference_berth_count=17)
        call_command('seed_verified_quays', verbosity=0)
        port.refresh_from_db()
        self.assertEqual(port.reference_berth_count, 17)

    def test_referenced_count_exposed_separately_from_operational_occupancy(self):
        from apps.accounts.models import Role, Permission
        user = User.objects.create_user(username='ports_readonly', password='SecureTestPass@815')
        role = Role.objects.create(name='Gestionnaire port de test')
        role.permissions.add(Permission.objects.create(name='Voir les quais', codename='view_docks'))
        user.role = role
        user.save(update_fields=['role'])
        port = Port.objects.create(name='bizerte', country='Tunisie')
        call_command('seed_verified_quays', verbosity=0)
        client = APIClient()
        client.force_authenticate(user)
        result = client.get('/api/operations/port-space/')
        self.assertEqual(result.status_code, 200)
        record = next(item for item in result.data if item['port_id'] == port.pk)
        self.assertEqual(record['reference_berth_count'], 12)
        self.assertEqual(record['total_docks'], 0)
        self.assertEqual(record['available_docks'], 0)
