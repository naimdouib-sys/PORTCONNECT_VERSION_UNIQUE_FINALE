from rest_framework.routers import DefaultRouter
from .views import BoatViewSet, PositionViewSet, InspectionViewSet, MaintenanceViewSet

router = DefaultRouter()
router.register('boats', BoatViewSet, basename='boat')
router.register('positions', PositionViewSet, basename='position')
router.register('inspections', InspectionViewSet, basename='inspection')
router.register('maintenances', MaintenanceViewSet, basename='maintenance')

urlpatterns = router.urls
