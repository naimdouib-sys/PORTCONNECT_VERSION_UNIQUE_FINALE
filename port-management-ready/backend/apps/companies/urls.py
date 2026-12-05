from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet, AgencyViewSet, PortViewSet, PortPositionViewSet
from django.urls import path

company_current = CompanyViewSet.as_view({'get': 'current', 'patch': 'current'})

router = DefaultRouter()
router.register('companies', CompanyViewSet, basename='company')
router.register('agencies', AgencyViewSet, basename='agency')
router.register('ports', PortViewSet, basename='port')
router.register('port-positions', PortPositionViewSet, basename='portposition')

urlpatterns = router.urls
urlpatterns += [
	path('current/', company_current, name='company-current'),
]