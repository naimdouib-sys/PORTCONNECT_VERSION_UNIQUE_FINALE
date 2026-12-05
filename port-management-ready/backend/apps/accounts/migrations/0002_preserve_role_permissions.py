from django.db import migrations, models


def preserve_existing_assignments(apps, schema_editor):
    # Existing DB: NEVER reset permissions already configured in the Admin UI.
    Role = apps.get_model('accounts', 'Role')
    Role.objects.all().update(permissions_initialized=True)


class Migration(migrations.Migration):
    dependencies = [('accounts', '0001_initial')]
    operations = [
        migrations.AddField(
            model_name='role', name='permissions_initialized',
            field=models.BooleanField(default=False),
        ),
        migrations.RunPython(preserve_existing_assignments, migrations.RunPython.noop),
    ]
