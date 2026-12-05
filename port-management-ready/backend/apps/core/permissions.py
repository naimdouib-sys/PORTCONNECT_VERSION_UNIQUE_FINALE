from rest_framework.permissions import BasePermission

# These are the codenames visible/editable in the EXISTING Admin > Permissions
# and Admin > Roles screens. No new UI and no hard-coded employee roles.
# On views not listed here, the historical authorization remains unchanged.
ACTION_PERMISSIONS = {
    'AgencyViewSet': {'read': 'view_agencies', 'write': 'manage_agencies'},
    'PortViewSet': {'read': 'view_ports', 'write': 'manage_ports'},
    'PortPositionViewSet': {'read': 'view_ports', 'write': 'manage_ports'},
    'BoatViewSet': {'read': 'view_boats', 'write': 'manage_boats',
                    'tracking_ticket': 'view_tracking', 'positions': 'view_tracking',
                    'at_sea': 'view_tracking', 'add_position': 'update_position'},
    'PositionViewSet': {'read': 'view_tracking', 'write': 'update_position'},
    'InspectionViewSet': {'read': 'manage_inspections', 'write': 'manage_inspections'},
    'MaintenanceViewSet': {'read': 'manage_maintenance', 'write': 'manage_maintenance'},
    'OwnerViewSet': {'read': 'view_owners', 'write': 'manage_owners'},
    'ShippingCompanyViewSet': {'read': 'view_shipping_companies', 'write': 'manage_shipping_companies'},
    'ClientViewSet': {'read': 'view_clients', 'write': 'manage_clients'},
    'SatisfactionRatingViewSet': {'read': 'view_clients', 'write': 'manage_clients'},
    'ProductViewSet': {'read': 'manage_products', 'write': 'manage_products'},
    'CargoViewSet': {'read': 'view_cargo', 'write': 'manage_cargo'},
    'CargoProductViewSet': {'read': 'view_cargo', 'write': 'manage_cargo'},
    'ContainerViewSet': {'read': 'manage_containers', 'write': 'manage_containers'},
    'BerthSlotViewSet': {'read': 'view_docks', 'write': 'manage_docks'},
    'DockViewSet': {'read': 'view_docks', 'write': 'manage_docks'},
    'VoyageViewSet': {'read': 'view_voyages', 'write': 'manage_voyages'},
    'StopoverViewSet': {'read': 'manage_stopovers', 'write': 'manage_stopovers'},
    'GeneralDeclarationViewSet': {'read': 'view_arrivals', 'write': 'plan_arrival'},
    'ArrivalDeclarationViewSet': {'read': 'view_arrivals', 'write': 'plan_arrival'},
    'ArrivalViewSet': {'read': 'view_arrivals', 'write': 'plan_arrival',
                       'confirm_arrival': 'update_arrival_status'},
    'ReservationViewSet': {'read': 'view_docks', 'write': 'manage_reservations'},
    'InvoiceViewSet': {'read': 'view_invoices', 'write': 'generate_invoice',
                       'validate_invoice': 'validate_invoice', 'summary': 'view_invoices',
                       'pdf': 'view_invoices'},
    'PaymentViewSet': {'read': 'view_invoices', 'write': 'manage_payments'},
    'DocumentViewSet': {'read': 'view_arrivals', 'write': 'manage_stopovers'},
}


def role_has_permission(user, codename):
    if not user or not user.is_authenticated or not user.is_active:
        return False
    if user.is_superuser:
        return True
    if not user.role_id:
        return False
    return user.role.permissions.filter(codename=codename).exists()


def mapped_view_permission(request, view):
    mapping = ACTION_PERMISSIONS.get(type(view).__name__)
    if mapping is None:
        return None  # explicitly retain legacy rules on unmapped endpoints
    action = getattr(view, 'action', None)
    if action in mapping:
        return mapping[action]
    return mapping['read' if request.method in ('GET', 'HEAD', 'OPTIONS') else 'write']


class HasRole(BasePermission):
    """Use DB-assigned permissions, never a hardcoded role name, on mapped views."""
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated or not user.is_active:
            return False
        required = mapped_view_permission(request, view)
        if required is not None:
            return role_has_permission(user, required)
        if user.is_superuser:
            return True
        return bool(user.role_id and user.role.name in getattr(view, 'allowed_roles', ()))


class RoleWritePermission(HasRole):
    """All mapped endpoints check DB codenames; legacy views retain read access."""
    def has_permission(self, request, view):
        if mapped_view_permission(request, view) is not None:
            return super().has_permission(request, view)
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return bool(request.user and request.user.is_authenticated and request.user.is_active)
        return super().has_permission(request, view)


class ArrivalConfirmationPermission(BasePermission):
    def has_permission(self, request, view):
        return role_has_permission(request.user, 'update_arrival_status')
