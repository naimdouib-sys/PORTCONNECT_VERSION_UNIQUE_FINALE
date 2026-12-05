import json
from urllib.parse import parse_qs
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from django.core.cache import cache
from django.contrib.auth import get_user_model
from apps.core.permissions import role_has_permission


@database_sync_to_async
def resolve_tracking_ticket(token):
    if not token or len(token) > 150:
        return None
    key = f'tracking:ticket:{token}'
    user_id = cache.get(key)
    cache.delete(key)  # one-time credential, expires after 45 seconds
    if not user_id:
        return None
    user = get_user_model().objects.select_related('role').filter(pk=user_id, is_active=True).first()
    if not role_has_permission(user, 'view_tracking'):
        return None
    return user.id


class TrackingConsumer(AsyncWebsocketConsumer):
    GROUP_NAME = 'tracking'

    async def connect(self):
        ticket = parse_qs(self.scope.get('query_string', b'').decode()).get('ticket', [None])[0]
        user_id = await resolve_tracking_ticket(ticket)
        if not user_id:
            await self.close(code=4403)
            return
        self.scope['tracking_user_id'] = user_id
        await self.channel_layer.group_add(self.GROUP_NAME, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if self.scope.get('tracking_user_id'):
            await self.channel_layer.group_discard(self.GROUP_NAME, self.channel_name)

    async def position_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'position_update',
            'boat_id': event['boat_id'], 'boat_name': event['boat_name'],
            'latitude': event['latitude'], 'longitude': event['longitude'],
            'speed': event['speed'], 'heading': event['heading'],
            'recorded_at': event['recorded_at'],
        }))

    async def boat_arrived(self, event):
        await self.send(text_data=json.dumps({
            'type': 'boat_arrived', 'boat_id': event['boat_id'], 'boat_name': event['boat_name'],
        }))
