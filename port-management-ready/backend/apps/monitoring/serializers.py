from rest_framework import serializers
import zipfile
from .models import Document, Notification, AuditLog


class DocumentSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True, required=False)
    download_url = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ['id', 'arrival', 'name', 'type', 'file', 'download_url', 'status', 'created_at']
        read_only_fields = ['created_at']

    def get_download_url(self, obj):
        return f'/api/monitoring/documents/{obj.pk}/download/' if obj.file else None

    def validate_file(self, value):
        import os
        extension = os.path.splitext(value.name)[-1].lower()
        if extension not in ('.pdf', '.jpg', '.jpeg', '.png', '.docx'):
            raise serializers.ValidationError('Formats autorisés : PDF, JPG, PNG, DOCX.')
        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError('Fichier trop volumineux (maximum 10 MB).')
        try:
            value.seek(0)
            signature = value.read(8)
            value.seek(0)
            if extension == '.pdf' and not signature.startswith(b'%PDF-'):
                raise serializers.ValidationError('Le contenu du fichier ne correspond pas à un PDF.')
            if extension == '.png' and signature != b'\x89PNG\r\n\x1a\n':
                raise serializers.ValidationError('Le contenu du fichier ne correspond pas à un PNG.')
            if extension in ('.jpg', '.jpeg') and not signature.startswith(b'\xff\xd8\xff'):
                raise serializers.ValidationError('Le contenu du fichier ne correspond pas à un JPEG.')
            if extension == '.docx':
                with zipfile.ZipFile(value) as archive:
                    names = archive.namelist()
                    if len(names) > 2000 or 'word/document.xml' not in names or '[Content_Types].xml' not in names:
                        raise serializers.ValidationError('DOCX invalide.')
        except (OSError, ValueError, zipfile.BadZipFile) as exc:
            raise serializers.ValidationError('Fichier illisible ou invalide.') from exc
        finally:
            value.seek(0)
        return value


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'category', 'severity', 'target_id', 'is_read', 'created_at']
        read_only_fields = ['user', 'title', 'message', 'category', 'severity', 'target_id', 'created_at']


class AuditLogSerializer(serializers.ModelSerializer):
   user_username = serializers.CharField(source='user.username', read_only=True, default='Système')
   class Meta:
    model = AuditLog
    fields = ['id', 'user', 'user_username', 'action', 'entity', 'ip_address', 'created_at']