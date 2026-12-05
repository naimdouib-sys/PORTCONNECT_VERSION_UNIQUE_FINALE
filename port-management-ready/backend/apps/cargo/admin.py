from django.contrib import admin
from .models import Product, Cargo, CargoProduct, Container

admin.site.register(Product)
admin.site.register(Cargo)
admin.site.register(CargoProduct)
admin.site.register(Container)
