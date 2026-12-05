from rest_framework.routers import DefaultRouter
from .views import OwnerViewSet, ShippingCompanyViewSet

router = DefaultRouter()
router.register('owners', OwnerViewSet, basename='owner')
router.register('shipping-companies', ShippingCompanyViewSet, basename='shippingcompany')

urlpatterns = router.urls
