from django.db import models
from apps.core.models import TimeStampedModel


class Client(TimeStampedModel):
    TYPE_CHOICES = [
        ('entreprise', 'Entreprise'),
        ('startup', 'Startup'),
    ]
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, blank=True)
    phone_fixe = models.CharField(max_length=50, blank=True, null=True)  
    email = models.EmailField(blank=True)
    # Nouveau
    address = models.TextField(blank=True, null=True)                   # Nouveau
    type = models.CharField(                                            # Nouveau
        max_length=20, 
        choices=TYPE_CHOICES, 
        default='entreprise'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.email})"
    
class SatisfactionRating(TimeStampedModel):
    client = models.ForeignKey('clients.Client', on_delete=models.CASCADE, related_name='ratings')
    cargo = models.ForeignKey('cargo.Cargo', on_delete=models.SET_NULL, null=True, blank=True, related_name='rating')
    score = models.PositiveSmallIntegerField(help_text="Note de 1 (très insatisfait) à 5 (très satisfait)")
    comment = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.client.name} - {self.score}/5"