from django.contrib.auth.models import AbstractUser
from django.db import models
from apps.core.models import TimeStampedModel


class Permission(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    codename = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Role(TimeStampedModel):
    name = models.CharField(max_length=50, unique=True)
    permissions = models.ManyToManyField(Permission, related_name='roles', blank=True)
    # Internal bootstrap marker; never exposed in the Admin UI.
    permissions_initialized = models.BooleanField(default=False)

    def __str__(self):
        return self.name

    
class User(AbstractUser, TimeStampedModel):
    role = models.ForeignKey('Role', on_delete=models.SET_NULL, null=True, blank=True, related_name='users')
    agency = models.ForeignKey('companies.Agency', on_delete=models.SET_NULL, null=True, blank=True, related_name='employees')
    phone = models.CharField(max_length=20, blank=True)

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='accounts_user_set',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='accounts_user_permissions_set',
        blank=True,
    )

    def __str__(self):
        return self.username