from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import (
    DockViewSet,
    BerthSlotViewSet,
    EmployeeStatsView,
    VoyageViewSet,
    ArrivalViewSet,
    StopoverViewSet,
    ReservationViewSet,
    PortSpaceView,
    GeneralDeclarationViewSet,
    ArrivalDeclarationViewSet,
)
router = DefaultRouter()
router.register('berth-slots', BerthSlotViewSet, basename='berth-slot')
router.register('docks', DockViewSet, basename='dock')
router.register('voyages', VoyageViewSet, basename='voyage')
router.register('arrivals', ArrivalViewSet, basename='arrival')
router.register('stopovers', StopoverViewSet, basename='stopover')
router.register('reservations', ReservationViewSet, basename='reservation')
router.register('arrival-declarations', ArrivalDeclarationViewSet, basename='arrival-declaration')
router.register('general-declarations', GeneralDeclarationViewSet, basename='general-declaration')

urlpatterns = router.urls + [
    path('employee-stats/', EmployeeStatsView.as_view(), name='employee-stats'),
    path('port-space/', PortSpaceView.as_view(), name='port-space'),
]