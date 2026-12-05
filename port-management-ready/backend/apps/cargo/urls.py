from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, CargoViewSet, CargoProductViewSet, ContainerViewSet

router = DefaultRouter()
router.register('products', ProductViewSet, basename='product')
router.register('cargos', CargoViewSet, basename='cargo')
router.register('cargo-products', CargoProductViewSet, basename='cargoproduct')
router.register('containers', ContainerViewSet, basename='container')

urlpatterns = router.urls
