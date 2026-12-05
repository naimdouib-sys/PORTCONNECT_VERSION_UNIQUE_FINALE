from rest_framework.routers import DefaultRouter
from .views import ClientViewSet, SatisfactionRatingViewSet

router = DefaultRouter()
router.register('clients', ClientViewSet, basename='client')
router.register('ratings', SatisfactionRatingViewSet, basename='rating')
urlpatterns = router.urls
