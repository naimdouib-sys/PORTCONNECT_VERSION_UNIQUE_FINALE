from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User

class EmployeeDashboardStatsTests(TestCase):
    def test_archived_boats_appear_and_charts_are_real(self):
        user = User.objects.create_user(username='employee_stats_test', password='TestStrong@812')
        api = APIClient()
        api.force_authenticate(user)
        call_command('restore_archived_boats', verbosity=0)
        response = api.get('/api/operations/employee-stats/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['boats_registered'], 2)
        self.assertEqual(response.data['warehouse_occupancy'], 0)
        self.assertEqual(len(response.data['monthly_stats']), 6)
        self.assertTrue(all(row['value'] == 0 for row in response.data['monthly_stats']))
        call_command('seed_demo_dashboard', verbosity=0)
        response = api.get('/api/operations/employee-stats/')
        self.assertEqual(sum(row['value'] for row in response.data['monthly_stats']), 3)
        self.assertEqual(len(response.data['cargo_by_category']), 3)
