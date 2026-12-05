from rest_framework import serializers
from .models import Company, Agency, Port, PortPosition
from apps.operations.models import Dock, BerthSlot


class CompanySerializer(serializers.ModelSerializer):
    logo = serializers.ImageField(required=False, allow_null=True)
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = ['id', 'name', 'address', 'phone', 'email', 'logo', 'logo_url', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_logo(self, image):
        if image and image.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('Logo trop volumineux (maximum 5 Mo).')
        return image

    def get_logo_url(self, obj):
        request = self.context.get('request')
        if obj.logo:
            if request is not None:
                return request.build_absolute_uri(obj.logo.url)
            return obj.logo.url
        return None


from rest_framework import serializers
from .models import Agency

class AgencySerializer(serializers.ModelSerializer):
    company_name = serializers.ReadOnlyField(source='company.name')
    # Le formulaire Employee ne demande pas de sélectionner une société.
    # Une agence est attachée à la société principale côté backend.
    company = serializers.PrimaryKeyRelatedField(
        queryset=Company.objects.all(), required=False, allow_null=True
    )

    class Meta:
        model = Agency
        fields = '__all__'

    def create(self, validated_data):
        if not validated_data.get('company'):
            company = Company.objects.order_by('pk').first()
            if company is None:
                company = Company.objects.create()
            validated_data['company'] = company
        return super().create(validated_data)
class PortPositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortPosition
        fields = ['id', 'port', 'name', 'latitude', 'longitude', 'characteristics']


class PortSerializer(serializers.ModelSerializer):
    positions = PortPositionSerializer(many=True, read_only=True)

    def validate_image(self, image):
        if image and image.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('Image de port trop volumineuse (maximum 5 Mo).')
        return image

    class Meta:
        model = Port
        fields = '__all__'


# ── Infrastructure nested serializers ──────────────────────────────────

class InfrastructureBerthSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = BerthSlot
        fields = [
            'id', 'label', 'order',
            'max_length', 'max_width', 'max_draft', 'status',
        ]


class InfrastructureDockSerializer(serializers.ModelSerializer):
    berth_slots = InfrastructureBerthSlotSerializer(many=True, read_only=True)

    class Meta:
        model = Dock
        fields = ['id', 'number', 'status', 'capacity', 'berth_slots']


class PortInfrastructureSerializer(serializers.ModelSerializer):
    docks = InfrastructureDockSerializer(many=True, read_only=True)

    class Meta:
        model = Port
        fields = ['id', 'name', 'country', 'docks', 'reference_berth_count', 'reference_berth_source']