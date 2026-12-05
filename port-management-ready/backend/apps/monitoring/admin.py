from django.contrib import admin
from .models import Document, Notification, AuditLog

admin.site.register(Document)
admin.site.register(Notification)
admin.site.register(AuditLog)
