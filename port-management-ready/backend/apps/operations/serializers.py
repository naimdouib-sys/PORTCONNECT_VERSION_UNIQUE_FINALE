from rest_framework import serializers
from .models import Arrival, Voyage, Dock, Stopover, Reservation, BerthSlot, ArrivalDeclaration, GeneralDeclaration

class BerthSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = BerthSlot
        fields = [
            'id', 'dock', 'label', 'order',
            'max_length', 'max_width', 'max_draft', 'status',
        ]


class BerthSlotDetailSerializer(serializers.ModelSerializer):
    dock_number = serializers.CharField(source='dock.number', read_only=True)
    port_name = serializers.CharField(source='dock.port.name', read_only=True)

    class Meta:
        model = BerthSlot
        fields = [
            'id', 'dock', 'dock_number', 'port_name',
            'label', 'order',
            'max_length', 'max_width', 'max_draft', 'status',
        ]


class DockSerializer(serializers.ModelSerializer):
    port_name = serializers.CharField(source='port.name', read_only=True)
    berth_slots = BerthSlotSerializer(many=True, read_only=True)

    class Meta:
        model = Dock
        fields = ['id', 'port', 'port_name', 'number', 'status', 'capacity', 'berth_slots']


from rest_framework import serializers
from .models import Voyage
from apps.fleet.serializers import BoatDetailSerializer
from apps.companies.serializers import AgencySerializer, PortSerializer

class VoyageSerializer(serializers.ModelSerializer):
    boat_detail = BoatDetailSerializer(source='boat', read_only=True)
    agency_detail = AgencySerializer(source='agency', read_only=True)
    origin_port_detail = PortSerializer(source='origin_port', read_only=True)
    destination_port_detail = PortSerializer(source='destination_port', read_only=True)

    class Meta:
        model = Voyage
        fields = [
            'id', 'voyage_number', 'boat', 'boat_detail', 'agency', 'agency_detail',
            'origin_port', 'origin_port_detail', 'destination_port', 'destination_port_detail',
            'last_port_of_call', 'next_port_of_call',
            'eta', 'etd', 'departure_date', 'arrival_date',
            'purpose', 'status', 'crew_count', 'passenger_count',
            'cargo_summary', 'remarks', 'created_at'
        ]


class StopoverSerializer(serializers.ModelSerializer):
    port_name = serializers.CharField(source='port.name', read_only=True)

    class Meta:
        model = Stopover
        fields = ['id', 'voyage', 'port', 'port_name', 'dock', 'start_date', 'end_date']

class GeneralDeclarationSerializer(serializers.ModelSerializer):
    class Meta:
        model = GeneralDeclaration
        fields = '__all__'
class ArrivalDeclarationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArrivalDeclaration
        fields = '__all__'
        
class ArrivalSerializer(serializers.ModelSerializer):
    voyage_number = serializers.CharField(source='voyage.voyage_number', read_only=True)
    port_name = serializers.CharField(source='port.name', read_only=True)
    declaration = serializers.SerializerMethodField()
    general_declaration = serializers.SerializerMethodField()

    class Meta:
        model = Arrival
        fields = [
            'id', 'voyage', 'voyage_number', 'port', 'port_name', 'dock',
            'arrival_date', 'eta', 'actual_arrival', 'status',
            'declaration', 'general_declaration',
        ]

    def get_declaration(self, obj):
        try:
            return ArrivalDeclarationSerializer(obj.declaration).data
        except ArrivalDeclaration.DoesNotExist:
            return None

    def get_general_declaration(self, obj):
        try:
            return GeneralDeclarationSerializer(obj.general_declaration).data
        except GeneralDeclaration.DoesNotExist:
            return None

class ReservationSerializer(serializers.ModelSerializer):
    boat_name = serializers.CharField(source='boat.name', read_only=True)
    berth_slot_label = serializers.CharField(source='berth_slot.label', read_only=True)
    berth_slot_dock_number = serializers.CharField(source='berth_slot.dock.number', read_only=True)

    class Meta:
        model = Reservation
        fields = [
            'id', 'boat', 'boat_name', 'berth_slot', 'berth_slot_label',
            'berth_slot_dock_number', 'voyage',
            'stopover', 'reservation_date', 'start_time', 'end_time', 'status',
        ]

    def validate(self, data):
        # Respect values already stored during PATCH as well as new values.
        existing = self.instance
        boat = data.get('boat', getattr(existing, 'boat', None))
        berth = data.get('berth_slot', getattr(existing, 'berth_slot', None))
        voyage = data.get('voyage', getattr(existing, 'voyage', None))
        stopover = data.get('stopover', getattr(existing, 'stopover', None))
        start = data.get('start_time', getattr(existing, 'start_time', None))
        end = data.get('end_time', getattr(existing, 'end_time', None))
        status_value = data.get('status', getattr(existing, 'status', 'pending'))
        if start and end and start >= end:
            raise serializers.ValidationError({'end_time': 'La fin doit être après le début.'})
        if stopover and voyage and stopover.voyage_id != voyage.id:
            raise serializers.ValidationError({'stopover': "L'escale ne correspond pas au voyage."})
        if boat and voyage and voyage.boat_id != boat.id:
            raise serializers.ValidationError({'boat': 'Le bateau ne correspond pas au voyage.'})
        if berth and boat:
            for dimension, maximum in (('loa','max_length'), ('beam','max_width'), ('summer_draft','max_draft')):
                value = getattr(boat, dimension, None)
                limit = getattr(berth, maximum, None)
                if value is not None and limit is not None and value > limit:
                    raise serializers.ValidationError({'berth_slot': 'Dimensions du bateau incompatibles avec le poste.'})
        if berth and start and end and status_value == 'confirmed':
            qs = Reservation.objects.filter(berth_slot=berth, status='confirmed',
                start_time__lt=end, end_time__gt=start)
            if existing:
                qs = qs.exclude(pk=existing.pk)
            if qs.exists():
                raise serializers.ValidationError({'berth_slot': 'Ce poste est déjà réservé sur cette période.'})
        return data
