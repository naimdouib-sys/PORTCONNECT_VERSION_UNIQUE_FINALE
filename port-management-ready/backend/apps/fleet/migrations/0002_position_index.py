from django.db import migrations, models
class Migration(migrations.Migration):
    dependencies = [('fleet', '0001_initial')]
    operations = [migrations.AddIndex(model_name='position', index=models.Index(fields=['boat', '-recorded_at'], name='fleet_latest_position_idx'))]
