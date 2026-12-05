from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [('companies', '0003_port_image')]
    operations = [
        migrations.AddField(model_name='port', name='reference_berth_count', field=models.PositiveSmallIntegerField(null=True, blank=True)),
        migrations.AddField(model_name='port', name='reference_berth_source', field=models.URLField(blank=True, max_length=500)),
    ]
