from rest_framework import serializers
from .models import Product, Cargo, CargoProduct, Container

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'


class CargoProductSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = CargoProduct
        fields = ['id', 'cargo', 'product', 'product_name', 'quantity']


class ContainerSerializer(serializers.ModelSerializer):
    boat_name = serializers.CharField(source='boat.name', read_only=True, default=None)

    class Meta:
        model = Container
        fields = '__all__'


class CargoSerializer(serializers.ModelSerializer):
    voyage_number = serializers.CharField(source='voyage.voyage_number', read_only=True, default=None)
    cargo_products = CargoProductSerializer(many=True, read_only=True)
    containers = ContainerSerializer(many=True, read_only=True)

    class Meta:
        model = Cargo
        fields = '__all__'