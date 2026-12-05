from django.db import models
from apps.core.models import TimeStampedModel
from django.conf import settings



class Document(TimeStampedModel):
    arrival = models.ForeignKey('operations.Arrival', on_delete=models.CASCADE, related_name='documents')
    name = models.CharField(max_length=150)
    type = models.CharField(max_length=50)
    file = models.FileField(upload_to='documents/')
    status = models.CharField(max_length=30, default='pending')

    def __str__(self):
        return self.name



class Notification(models.Model):
    TYPE_CHOICES = (
        ('VESSEL', 'Arrivée de Navire'),
        ('CONTAINER', 'Conteneur'),
        ('CUSTOMS', 'Douanes'),
        ('SYSTEM', 'Système'),
    )

    SEVERITY_CHOICES = (
        ('info', 'Information'),
        ('warning', 'Avertissement'),
        ('danger', 'Urgent'),
    )

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=255)
    message = models.TextField()
    category = models.CharField(max_length=20, choices=TYPE_CHOICES, default='SYSTEM')
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default='info')
    target_id = models.CharField(max_length=100, blank=True, null=True) # Ex: Nom du navire "Ever Given"
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class AuditLog(TimeStampedModel):
    user = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True, related_name='audit_logs')
    action = models.CharField(max_length=50)
    entity = models.CharField(max_length=100)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    def __str__(self):
        return f"{self.action} sur {self.entity} par {self.user}"
