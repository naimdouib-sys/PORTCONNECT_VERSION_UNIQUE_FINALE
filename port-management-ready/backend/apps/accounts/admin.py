from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Role, Permission


class UserAdmin(BaseUserAdmin):
    list_display = ['id', 'username', 'email', 'role', 'agency', 'is_active', 'is_staff']
    list_filter = ['role', 'is_active', 'is_staff']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Port Management', {'fields': ('role', 'agency', 'phone')}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Port Management', {'fields': ('role', 'agency', 'phone')}),
    )


admin.site.register(User, UserAdmin)
admin.site.register(Role)
admin.site.register(Permission)