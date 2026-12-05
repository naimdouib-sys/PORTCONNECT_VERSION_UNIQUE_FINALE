from rest_framework.permissions import BasePermission


# DEPRECATED: compatibility wrapper. Prefer using `HasRole` on views.
class IsFinanceRole(BasePermission):
    """Autorise si user est superuser ou si son rôle est 'Responsable Financier'."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser:
            return True
        return bool(user.role and user.role.name in ('Responsable Financier', 'Finance'))
