# apps/fleet/serializers.py — VERSION CORRIGÉE (BoatListSerializer ajouté)

from rest_framework import serializers
from .models import Boat, Position, Inspection, Maintenance


class PositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Position
        fields = '__all__'


class InspectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Inspection
        fields = '__all__'


class MaintenanceSerializer(serializers.ModelSerializer):
    boat_name = serializers.CharField(source='boat.name', read_only=True)
    class Meta:
        model = Maintenance
        fields = '__all__'


from rest_framework import serializers
from .models import Boat

class BoatListSerializer(serializers.ModelSerializer):
    """Base/List Serializer for light payloads."""
    last_position = serializers.SerializerMethodField()
    owner_name = serializers.CharField(source='owner.name', read_only=True)
    shipping_company_name = serializers.CharField(source='shipping_company.name', read_only=True)

    class Meta:
        model = Boat
        fields = [
            'id', 'imo', 'name', 'vessel_type', 'status',
            'owner_name', 'shipping_company_name', 'last_position',
        ]

    def get_last_position(self, obj):
        # Uses prefetched cache if available, falling back to query for single-item retrieve
        if hasattr(obj, 'latest_recorded_at'):
            if obj.latest_recorded_at is None:
                return None
            return {'latitude': float(obj.latest_lat), 'longitude': float(obj.latest_lon),
                    'speed': float(obj.latest_speed) if obj.latest_speed is not None else None,
                    'recorded_at': obj.latest_recorded_at.isoformat()}
        if hasattr(obj, 'prefetched_last_position'):
            latest = obj.prefetched_last_position[0] if obj.prefetched_last_position else None
        else:
            latest = obj.positions.order_by('-recorded_at').first()

        if not latest:
            return None
            
        return {
            'latitude': float(latest.latitude),
            'longitude': float(latest.longitude),
            'speed': float(latest.speed) if latest.speed is not None else None,
            'recorded_at': latest.recorded_at.isoformat(),
        }


class BoatDetailSerializer(BoatListSerializer):
    """Detailed Serializer inheriting fields and methods from BoatListSerializer."""
    class Meta(BoatListSerializer.Meta):
        fields = BoatListSerializer.Meta.fields + [
            'flag', 'flag_code', 'call_sign', 'registration_number', 
            'port_of_registration', 'loa', 'beam', 'summer_draft', 
            'max_summer_draft', 'volume', 'grt', 'nrt', 'dwt', 'capacity', 
            'engine', 'speed_knots', 'number_of_holds', 'equipment', 
            'year_built', 'passenger_capacity', 'crew_capacity', 
            'animals_onboard_allowed', 'owner', 'shipping_company',
        ]
        read_only_fields = ['max_summer_draft', 'volume']