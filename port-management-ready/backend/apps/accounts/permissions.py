from rest_framework.permissions import BasePermission


# DEPRECATED: legacy permission classes kept for compatibility with older code.
# Prefer using `apps.core.permissions.HasRole` with `allowed_roles` on views.

class IsAdminRole(BasePermission):
    """Compat layer: autorise si l'utilisateur est superuser ou si son rôle
    correspond au nom historique 'Admin' ou au nouveau nom 'Administrateur Système'.
    """

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser:
            return True
        return bool(user.role and user.role.name in ('Admin', 'Administrateur Système'))


class IsEmployeeRole(BasePermission):
    """Compat layer: autorise un ensemble large de rôles opérationnels (anciennement
    'Employé'). Consulte la liste ci-dessous si tu veux restreindre l'accès.
    """

    EMPLOYEE_ROLE_NAMES = (
        'Employé',
        'Coordinateur Opérations',
        'Responsable Flotte',
        'Responsable Tracking',
        'Gestionnaire Cargaisons',
        'Gestionnaire Clients',
        'Responsable Financier',
    )

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser:
            return True
        return bool(user.role and user.role.name in self.EMPLOYEE_ROLE_NAMES)