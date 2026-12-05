from django.contrib import admin
from .models import Dock, BerthSlot, Voyage, Arrival, Stopover, Reservation

admin.site.register(Dock)
admin.site.register(BerthSlot)
admin.site.register(Voyage)
admin.site.register(Arrival)
admin.site.register(Stopover)
admin.site.register(Reservation)
