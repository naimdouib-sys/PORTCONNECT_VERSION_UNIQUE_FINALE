from rest_framework.routers import DefaultRouter
from .views import DocumentViewSet, NotificationViewSet, AuditLogViewSet

router = DefaultRouter()
router.register('documents', DocumentViewSet, basename='document')
router.register('notifications', NotificationViewSet, basename='notification')
router.register('audit-logs', AuditLogViewSet, basename='audit-log')

urlpatterns = router.urls
