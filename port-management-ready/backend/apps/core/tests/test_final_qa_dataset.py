"""QA fixture + API regression tests. Django creates a throwaway test database."""
import csv
import io
import tempfile
from pathlib import Path
from unittest.mock import Mock

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Role
from apps.companies.models import Company, Agency, Port
from apps.clients.models import Client
from apps.partners.models import Owner, ShippingCompany
from apps.fleet.models import Boat
from apps.cargo.models import Cargo, Container
from apps.operations.models import Voyage
from apps.finance.models import Invoice
from apps.core.qa_fixtures import USERS
from apps.companies.serializers import PortSerializer, CompanySerializer


class FinalQADatasetTests(TestCase):
    def setUp(self):
        output = io.StringIO()
        call_command('seed_roles', stdout=output, verbosity=0)
        call_command('seed_permissions', stdout=output, verbosity=0)
        self.temporary = tempfile.TemporaryDirectory(prefix='pmqa-', dir='/tmp')
        self.addCleanup(self.temporary.cleanup)
        self.credentials_path = Path(self.temporary.name) / 'credentials.csv'

    def seed(self, reset=False):
        params = {'credentials_file': str(self.credentials_path), 'stdout': io.StringIO(), 'verbosity': 0}
        if reset:
            params['reset_qa_passwords'] = True
        call_command('seed_qa_dataset', **params)
        with open(self.credentials_path, newline='', encoding='utf-8-sig') as handle:
            return list(csv.DictReader(handle))

    def test_seed_full_dataset_is_idempotent_and_preserves_existing_admin(self):
        original_admin = get_user_model().objects.create_superuser(
            username='my_real_admin', password='RealPassword!987')
        # Verify settings singleton cannot be replaced by fictional QA company.
        company = Company.objects.create(name='Original company')
        role = Role.objects.get(name='Coordinateur Opérations')
        role.permissions.clear()
        role.permissions_initialized = True
        role.save(update_fields=['permissions_initialized'])
        first = self.seed()
        self.assertEqual(len(first), 7)
        self.assertEqual(sum(bool(row['password']) for row in first), 7)
        self.assertEqual({row['username'] for row in first}, {row['username'] for row in USERS})
        self.assertEqual(Agency.objects.filter(name__startswith='PMQA -').count(), 3)
        self.assertEqual(Owner.objects.filter(name__startswith='PMQA -').count(), 3)
        self.assertEqual(ShippingCompany.objects.filter(name__startswith='PMQA -').count(), 3)
        self.assertEqual(Client.objects.filter(name__startswith='PMQA -').count(), 6)
        self.assertEqual(Boat.objects.filter(imo__startswith='PMQA-').count(), 3)
        self.assertEqual(Voyage.objects.filter(voyage_number__startswith='PMQA-').count(), 3)
        self.assertEqual(Cargo.objects.filter(reference__startswith='PMQA-').count(), 3)
        self.assertEqual(Container.objects.filter(container_number__startswith='PMQA-').count(), 3)
        self.assertEqual(Invoice.objects.filter(number__startswith='PMQA-').count(), 2)
        account = get_user_model().objects.get(username='qa_operations')
        original_hash = account.password
        self.assertEqual(account.role.name, 'Coordinateur Opérations')
        self.assertEqual(account.agency.name, 'PMQA - Agence Sfax')
        self.assertTrue(account.check_password(next(row['password'] for row in first if row['username'] == 'qa_operations')))
        second = self.seed()
        self.assertEqual(len(second), 7)
        self.assertTrue(all(not row['password'] for row in second))
        self.assertEqual(get_user_model().objects.get(username='qa_operations').password, original_hash)
        self.assertEqual(get_user_model().objects.filter(username__startswith='qa_').count(), 7)
        self.assertEqual(Role.objects.get(name='Coordinateur Opérations').permissions.count(), 0)
        self.assertEqual(Company.objects.order_by('pk').first(), company)
        original_admin.refresh_from_db()
        self.assertTrue(original_admin.is_superuser)
        self.assertTrue(original_admin.check_password('RealPassword!987'))

    def test_password_rotation_only_affects_qa_accounts(self):
        self.seed()
        qa = get_user_model().objects.get(username='qa_finance')
        old_hash = qa.password
        real_user = get_user_model().objects.create_user(username='ordinary', password='KeepThis!123')
        rotated = self.seed(reset=True)
        qa.refresh_from_db()
        real_user.refresh_from_db()
        self.assertNotEqual(qa.password, old_hash)
        self.assertTrue(qa.check_password(next(row['password'] for row in rotated if row['username'] == 'qa_finance')))
        self.assertTrue(real_user.check_password('KeepThis!123'))

    def test_qa_credentials_allow_real_jwt_login(self):
        rows = self.seed()
        login = next(row for row in rows if row['username'] == 'qa_clients')
        response = APIClient().post('/api/auth/login/', {
            'username': login['username'], 'password': login['password']
        }, format='json')
        self.assertEqual(response.status_code, 200, getattr(response, 'data', None))
        self.assertIn('access', response.data)


class CriticalFormsAndSecurityTests(TestCase):
    def setUp(self):
        self.admin = get_user_model().objects.create_superuser(username='admin_forms', password='StrongPass!123')
        self.client = APIClient()
        self.client.force_authenticate(self.admin)

    def test_user_creation_no_agency_valid_password_and_edit(self):
        role = Role.objects.create(name='Coordinateur Opérations')
        created = self.client.post('/api/accounts/users/', {
            'username': 'employee_form', 'email': 'employee_form@example.test',
            'first_name': 'Nour', 'last_name': 'Karoui', 'role': role.pk,
            'agency': None, 'password': 'SecureTemp!567',
        }, format='json')
        self.assertEqual(created.status_code, 201, getattr(created, 'data', None))
        user = get_user_model().objects.get(username='employee_form')
        self.assertIsNone(user.agency)
        self.assertTrue(user.check_password('SecureTemp!567'))
        updated = self.client.patch(f'/api/accounts/users/{user.pk}/', {
            'last_name': 'Mansouri', 'phone': '00000079'
        }, format='json')
        self.assertEqual(updated.status_code, 200, getattr(updated, 'data', None))
        user.refresh_from_db()
        self.assertEqual(user.last_name, 'Mansouri')
        self.assertEqual(user.phone, '00000079')

    def test_user_rejects_short_password_with_field_error(self):
        rejected = self.client.post('/api/accounts/users/', {
            'username': 'short_password', 'password': '1234567',
        }, format='json')
        self.assertEqual(rejected.status_code, 400)
        self.assertIn('password', rejected.data)
        self.assertFalse(get_user_model().objects.filter(username='short_password').exists())

    def test_admin_cannot_delete_self(self):
        response = self.client.delete(f'/api/accounts/users/{self.admin.pk}/')
        self.assertEqual(response.status_code, 403)
        self.assertTrue(get_user_model().objects.filter(pk=self.admin.pk).exists())

    def test_non_superuser_admin_cannot_reset_superuser(self):
        role = Role.objects.create(name='Administrateur Système')
        staff = get_user_model().objects.create_user(username='limited_admin', role=role, password='StrongPass!123')
        self.client.force_authenticate(staff)
        response = self.client.patch(f'/api/accounts/users/{self.admin.pk}/', {'password': 'AttackerPass!123'}, format='json')
        self.assertEqual(response.status_code, 403)
        self.admin.refresh_from_db()
        self.assertTrue(self.admin.check_password('StrongPass!123'))

    def test_agency_creation_without_company_and_update(self):
        created = self.client.post('/api/companies/agencies/', {
            'name': 'QA AG - Independent', 'city': 'Sfax',
            'phone_mobile': '00000055', 'email': 'agence@example.test'
        }, format='json')
        self.assertEqual(created.status_code, 201, getattr(created, 'data', None))
        agency = Agency.objects.get(name='QA AG - Independent')
        self.assertIsNotNone(agency.company_id)
        updated = self.client.patch(f'/api/companies/agencies/{agency.pk}/', {
            'city': 'Tunis', 'phone_mobile': '00000066',
        }, format='json')
        self.assertEqual(updated.status_code, 200, getattr(updated, 'data', None))
        agency.refresh_from_db()
        self.assertEqual(agency.city, 'Tunis')
        self.assertEqual(agency.phone_mobile, '00000066')

    def test_owner_shipping_company_client_crud(self):
        scenarios = [
            ('/api/partners/owners/', Owner, {'name': 'QA Owner', 'country': 'Tunisie'}, {'country': 'Italie'}),
            ('/api/partners/shipping-companies/', ShippingCompany, {'name': 'QA Shipping', 'country': 'Tunisie'}, {'country': 'France'}),
            ('/api/clients/clients/', Client, {'name': 'QA Client', 'type': 'entreprise', 'email': 'client@example.test'}, {'phone': '00000000'}),
        ]
        for url, model, form, changes in scenarios:
            with self.subTest(url=url):
                response = self.client.post(url, form, format='json')
                self.assertEqual(response.status_code, 201, getattr(response, 'data', None))
                record = model.objects.get(name=form['name'])
                patched = self.client.patch(f'{url}{record.pk}/', changes, format='json')
                self.assertEqual(patched.status_code, 200, getattr(patched, 'data', None))
                record.refresh_from_db()
                for key, value in changes.items():
                    self.assertEqual(getattr(record, key), value)

    def test_unauthenticated_endpoints_stay_private(self):
        self.client.force_authenticate(user=None)
        for url in ('/api/accounts/users/','/api/clients/clients/','/api/finance/invoices/','/api/companies/ports/'):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 401)

    def test_media_upload_bounds(self):
        too_large = Mock(size=6 * 1024 * 1024)
        with self.assertRaises(Exception):
            CompanySerializer().validate_logo(too_large)
        with self.assertRaises(Exception):
            PortSerializer().validate_image(too_large)

    def test_employee_without_permissions_cannot_create_clients(self):
        employee = get_user_model().objects.create_user(username='qa_no_perms', password='StrongPass!123')
        self.client.force_authenticate(employee)
        response = self.client.post('/api/clients/clients/', {'name': 'Forbidden'}, format='json')
        self.assertEqual(response.status_code, 403)
        self.assertFalse(Client.objects.filter(name='Forbidden').exists())

class InputValidationRegressions(TestCase):
    def test_registered_password_common_returns_400_not_500(self):
        from apps.accounts.serializers import UserRegisterSerializer
        ser = UserRegisterSerializer(data={
            'username': 'commonpw', 'email': 'common@example.test',
            'password': 'password', 'confirm_password': 'password',
        })
        self.assertFalse(ser.is_valid())
        self.assertIn('password', ser.errors)

    def test_document_extension_spoofing_is_rejected(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from rest_framework.exceptions import ValidationError as DRFValidationError
        from apps.monitoring.serializers import DocumentSerializer
        disguised = SimpleUploadedFile('fake.pdf', b'<html><script>alert(1)</script></html>', content_type='application/pdf')
        with self.assertRaises(DRFValidationError):
            DocumentSerializer().validate_file(disguised)

    def test_document_valid_pdf_header_accepted(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from apps.monitoring.serializers import DocumentSerializer
        pdf = SimpleUploadedFile('valid.pdf', b'%PDF-1.4\n1 0 obj\nendobj\n%%EOF', content_type='application/pdf')
        self.assertIs(DocumentSerializer().validate_file(pdf), pdf)
