from django.contrib import admin
from .models import Boat, Position, Inspection, Maintenance

admin.site.register(Boat)
admin.site.register(Position)
admin.site.register(Inspection)
admin.site.register(Maintenance)
