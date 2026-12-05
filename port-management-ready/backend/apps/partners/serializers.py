from rest_framework import serializers

from apps.companies.models import Company
from .models import Owner, ShippingCompany
from apps.fleet.models import Boat


class OwnerSerializer(serializers.ModelSerializer):
    boats = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Boat.objects.all(),
        required=False,
        help_text='Boats owned by this owner (association field).',
    )
    boat_count = serializers.IntegerField(source='boats.count', read_only=True)

    class Meta:
        model = Owner
        fields = '__all__'

    def create(self, validated_data):
        boats = validated_data.pop('boats', [])
        owner = Owner.objects.create(**validated_data)
        if boats:
            Boat.objects.filter(pk__in=[b.pk for b in boats]).update(owner=owner)
        return owner

    def update(self, instance, validated_data):
        boats = validated_data.pop('boats', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if boats is not None:
            boat_ids = [b.pk for b in boats]
            # Unassign boats that are no longer selected.
            Boat.objects.filter(owner=instance).exclude(pk__in=boat_ids).update(owner=None)
            # Assign the newly selected boats to this owner.
            Boat.objects.filter(pk__in=boat_ids).update(owner=instance)
        return instance


class ShippingCompanySerializer(serializers.ModelSerializer):
    company = serializers.PrimaryKeyRelatedField(queryset=Company.objects.all(), required=False, allow_null=True)
    company_name = serializers.CharField(source='company.name', read_only=True, default=None)
    fleet_size = serializers.ReadOnlyField()
    boats = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Boat.objects.all(),
        required=False,
        write_only=True
    )

    class Meta:
        model = ShippingCompany
        fields = [
            'id', 'company', 'company_name', 'name', 'country', 'contact',
            'address', 'email', 'website', 'imo_company_number',
            'doc_holder', 'pi_club', 'fleet_size', 'boats'
        ]

    def create(self, validated_data):
        boats = validated_data.pop('boats', [])
        shipping_company = ShippingCompany.objects.create(**validated_data)
        if boats:
            Boat.objects.filter(pk__in=[b.pk for b in boats]).update(shipping_company=shipping_company)
        return shipping_company

    def update(self, instance, validated_data):
        boats = validated_data.pop('boats', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if boats is not None:
            boat_ids = [b.pk for b in boats]
            # Dissocier les anciens navires
            Boat.objects.filter(shipping_company=instance).exclude(pk__in=boat_ids).update(shipping_company=None)
            # Associer les nouveaux
            Boat.objects.filter(pk__in=boat_ids).update(shipping_company=instance)
        return instance