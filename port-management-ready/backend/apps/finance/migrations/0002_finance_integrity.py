from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [('finance', '0001_initial')]
    operations = [
        migrations.AlterField(model_name='invoice', name='cargo',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,
                related_name='invoices', to='cargo.cargo')),
        migrations.AlterField(model_name='invoice', name='client',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,
                related_name='invoices', to='clients.client')),
        migrations.AlterField(model_name='payment', name='invoice',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,
                related_name='payments', to='finance.invoice')),
    ]
