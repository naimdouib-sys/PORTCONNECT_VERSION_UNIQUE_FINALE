import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const createBoatIcon = (heading = 0, isSelected = false) => {
  const color = isSelected ? '#dc3545' : '#0d6efd'; // Rouge si sélectionné, Bleu sinon
  
  return L.divIcon({
    className: 'custom-boat-marker',
    html: `
      <div style="
        background-color: ${color};
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 3px 8px rgba(0,0,0,0.4);
        transform: rotate(${heading}deg);
        transition: all 0.3s ease;
      " title="Cap: ${heading}°">
        <i class="bi bi-navigation-fill" style="font-size: 18px;"></i>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
};

const TrackingMap = ({ boats = [], boatsAtSea, liveRoutes = {}, livePositions = {}, selectedBoatId = null, onSelectBoat }) => {
  const displayBoats = boatsAtSea || boats
  const defaultCenter = [36.8000, 10.3000];

  return (
    <div className="card border-0 shadow-sm overflow-hidden" style={{ height: '600px' }}>
      <MapContainer
        center={defaultCenter}
        zoom={11}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {displayBoats.map((boat) => {
          const boatId = boat.boat_id || boat.id;
          
          // 1. Comparaison sécurisée des IDs (convertis en String)
          const isSelected = selectedBoatId !== null && selectedBoatId !== undefined && 
                             String(selectedBoatId) === String(boatId);

          const live = livePositions[boatId] || {}
          const coords = boat.current_position || boat.last_position || {}
          const lat = Number(live.latitude ?? coords.latitude ?? boat.latitude)
          const lon = Number(live.longitude ?? coords.longitude ?? boat.longitude)
          const heading = Number(live.heading ?? boat.heading ?? 0)
          const speed = Number(live.speed ?? coords.speed ?? boat.speed ?? 0)
          const points = liveRoutes[boatId] || boat.position_history || boat.history || []
          const polylineCoords = Array.isArray(points) ? points
            .filter((pos) => pos.latitude != null && pos.longitude != null)
            .map((pos) => [Number(pos.latitude), Number(pos.longitude)]) : []
          if (Number.isFinite(lat) && Number.isFinite(lon)) polylineCoords.push([lat, lon])
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null

          return (
            <React.Fragment key={boatId}>
              {/* 2. Ajout de key dynamique pour forcer Leaflet à recolorer la ligne immédiatement */}
              {polylineCoords.length > 1 && (
                <Polyline
                  key={`line-${boatId}-${isSelected}`}
                  positions={polylineCoords}
                  eventHandlers={{
                    click: () => onSelectBoat && onSelectBoat(boat),
                  }}
                  pathOptions={{
                    color: isSelected ? '#dc3545' : '#0d6efd', // Rouge si sélectionné, Bleu sinon
                    weight: isSelected ? 6 : 3,
                    opacity: isSelected ? 1.0 : 0.6,
                    dashArray: isSelected ? undefined : '6, 8',
                  }}
                />
              )}

              <Marker
                key={`marker-${boatId}-${isSelected}`}
                position={[lat, lon]}
                icon={createBoatIcon(heading, isSelected)}
                eventHandlers={{
                  click: () => onSelectBoat && onSelectBoat(boat),
                }}
              >
                <Popup>
                  <div className="p-1">
                    <h6 className="fw-bold mb-1 text-primary">{boat.boat_name || boat.name}</h6>
                    <hr className="my-1" />
                    <div className="small">
                      <div><strong>Vitesse :</strong> {speed} nœuds</div>
                      <div><strong>Cap :</strong> {heading}°</div>
                      <div><strong>Position :</strong> {lat.toFixed(4)}, {lon.toFixed(4)}</div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default TrackingMap;