from django.contrib import admin
from .models import Company, Agency, Port, PortPosition

admin.site.register(Company)
admin.site.register(Agency)
admin.site.register(Port)
admin.site.register(PortPosition)