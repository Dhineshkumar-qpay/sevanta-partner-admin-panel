import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { Layers } from 'lucide-react';

function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom(), { animate: true });
    }
  }, [center, zoom, map]);
  return null;
}

export default function MapView({
  center = [12.9716, 77.5946], // Bengaluru default
  zoom = 12,
  className = 'h-[500px] w-full rounded-xl overflow-hidden border border-[#E8EAF1]',
  children,
}) {
  const [mapStyle, setMapStyle] = useState('street');

  return (
    <div className={`relative ${className}`}>
      {/* Hybrid / Street Switcher */}
      <div className="absolute top-3 right-3 z-[400] inline-flex items-center gap-1 p-1 rounded-xl bg-white/90 backdrop-blur-md border border-[#E5E8F0] shadow-md">
        <Layers className="w-3.5 h-3.5 text-[#38479F] ml-1.5 mr-0.5" />
        <button
          type="button"
          onClick={() => setMapStyle('terrain')}
          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${mapStyle === 'terrain'
            ? 'bg-[#38479F] text-white'
            : 'text-[#64748B] hover:text-[#15192C]'
            }`}
        >
          Terrain
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('street')}
          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${mapStyle === 'street'
            ? 'bg-[#38479F] text-white'
            : 'text-[#64748B] hover:text-[#15192C]'
            }`}
        >
          Street
        </button>
      </div>

      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        {mapStyle === 'terrain' ? (
          <>
            <TileLayer
              attribution="Tiles &copy; Esri"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"
              opacity={0.85}
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
            />
          </>
        ) : (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        )}
        <MapRecenter center={center} zoom={zoom} />
        {children}
      </MapContainer>
    </div>
  );
}
