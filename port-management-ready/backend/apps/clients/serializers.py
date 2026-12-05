from rest_framework import serializers
from .models import Client, SatisfactionRating


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = '__all__'

class SatisfactionRatingSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source='client.name', read_only=True)

    class Meta:
        model = SatisfactionRating
        fields = ['id', 'client', 'client_name', 'cargo', 'score', 'comment', 'created_at']

    def validate_score(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("La note doit être comprise entre 1 et 5.")
        return value