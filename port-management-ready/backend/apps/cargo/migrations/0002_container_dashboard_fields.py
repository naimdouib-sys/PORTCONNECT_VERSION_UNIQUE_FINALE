from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [('cargo', '0001_initial')]

    operations = [
        migrations.AddField(model_name='container', name='storage_bay', field=models.CharField(max_length=100, blank=True)),
        migrations.AddField(model_name='container', name='handling_status', field=models.CharField(max_length=30, choices=[('at_berth','À quai'),('in_transit','En transit'),('cleared','Dédouané'),('customs_hold','En attente de douane')], default='at_berth')),
    ]
