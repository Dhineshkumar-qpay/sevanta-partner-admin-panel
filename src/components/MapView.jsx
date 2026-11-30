import React, { useEffect, useRef, useState } from 'react';
import { Layers, Loader2, AlertCircle } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = 'AIzaSyCoshgsuhsidJHUYINfguhsrhFZEZSIxyM';

const CLEAN_MAP_STYLES = [
  { elementType: 'geometry', stylers: [{ color: '#f5f7fb' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#ffffff' }] },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#94a3b8' }],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#eef2f7' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#e3f1e8' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#e2e8f0' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#cbd5e1' }],
  },
  {
    featureType: 'transit.line',
    elementType: 'geometry',
    stylers: [{ color: '#e5e7eb' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#dbeafe' }],
  },
];

let googleMapsPromise = null;

function loadGoogleMaps(apiKey) {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps failed to initialize'));
      }
    };
    script.onerror = () =>
      reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

const MAP_TYPES = [
  { id: 'roadmap', label: 'Map' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'satellite', label: 'Satellite' },
];

function createMarkerSvgIcon(maps, type) {
  if (type === 'selectedPartner') {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="20" fill="#38479F" fill-opacity="0.18"/>
        <circle cx="22" cy="22" r="15" fill="#38479F" stroke="#FFFFFF" stroke-width="3"/>
        <text x="22" y="25.5" text-anchor="middle" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="10" font-weight="800">DP</text>
      </svg>`;
    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
      scaledSize: new maps.Size(44, 44),
      anchor: new maps.Point(22, 22),
    };
  }
  if (type === 'pickup') {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 34 34">
        <circle cx="17" cy="17" r="15" fill="#F16E1C" fill-opacity="0.20"/>
        <circle cx="17" cy="17" r="11" fill="#F16E1C" stroke="#FFFFFF" stroke-width="2.5"/>
        <text x="17" y="20.5" text-anchor="middle" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="10" font-weight="800">P</text>
      </svg>`;
    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
      scaledSize: new maps.Size(34, 34),
      anchor: new maps.Point(17, 17),
    };
  }
  if (type === 'drop') {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 34 34">
        <circle cx="17" cy="17" r="15" fill="#16A36A" fill-opacity="0.20"/>
        <circle cx="17" cy="17" r="11" fill="#16A36A" stroke="#FFFFFF" stroke-width="2.5"/>
        <text x="17" y="20.5" text-anchor="middle" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="10" font-weight="800">D</text>
      </svg>`;
    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
      scaledSize: new maps.Size(34, 34),
      anchor: new maps.Point(17, 17),
    };
  }
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="13" fill="#38479F" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="16" y="19.5" text-anchor="middle" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="9" font-weight="700">DP</text>
    </svg>`;
  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new maps.Size(32, 32),
    anchor: new maps.Point(16, 16),
  };
}

export default function MapView({
  center = [12.9716, 77.5946],
  zoom = 13,
  className = 'h-[500px] w-full',
  markers = [],
  polylines = [],
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const overlaysRef = useRef({ markers: [], polylines: [], infoWindow: null });

  const [mapType, setMapType] = useState('roadmap');
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errorMsg, setErrorMsg] = useState('');

  // Initialize Google Map once
  useEffect(() => {
    let cancelled = false;

    loadGoogleMaps(GOOGLE_MAPS_API_KEY)
      .then((maps) => {
        if (cancelled || !containerRef.current) return;

        const map = new maps.Map(containerRef.current, {
          center: { lat: center[0], lng: center[1] },
          zoom,
          mapTypeId: mapType,
          styles: CLEAN_MAP_STYLES,
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: false,
          streetViewControl: false,
          mapTypeControl: false,
        });

        mapRef.current = map;
        overlaysRef.current.infoWindow = new maps.InfoWindow();
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus('error');
        setErrorMsg(err?.message || 'Unable to load Google Maps');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Update map type & clean styling
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setMapTypeId(mapType);
    map.setOptions({
      styles: mapType === 'roadmap' ? CLEAN_MAP_STYLES : null,
    });
  }, [mapType]);

  // Smoothly pan to center when selected order changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !center) return;
    map.panTo({ lat: center[0], lng: center[1] });
    if (zoom) map.setZoom(zoom);
  }, [center, zoom]);

  // Sync markers and polylines
  useEffect(() => {
    const map = mapRef.current;
    const maps = window.google?.maps;
    if (!map || !maps || status !== 'ready') return;

    // Clear previous overlays
    overlaysRef.current.markers.forEach((m) => m.setMap(null));
    overlaysRef.current.polylines.forEach((p) => p.setMap(null));
    overlaysRef.current.markers = [];
    overlaysRef.current.polylines = [];

    // Draw polylines
    polylines.forEach((line) => {
      const path = (line.positions || []).map(([lat, lng]) => ({ lat, lng }));
      const polyOptions = {
        path,
        geodesic: true,
        strokeColor: line.color || '#38479F',
        strokeOpacity: line.dashed ? 0 : line.opacity ?? 0.9,
        strokeWeight: line.weight || 3.5,
        map,
      };

      if (line.dashed) {
        polyOptions.icons = [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: line.opacity ?? 0.9,
              strokeWeight: line.weight || 3.5,
              scale: 3.5,
            },
            offset: '0',
            repeat: '16px',
          },
        ];
      }

      const poly = new maps.Polyline(polyOptions);
      overlaysRef.current.polylines.push(poly);
    });

    // Draw markers
    markers.forEach((item) => {
      const marker = new maps.Marker({
        position: { lat: item.position[0], lng: item.position[1] },
        map,
        icon: createMarkerSvgIcon(maps, item.type),
        title: item.title || '',
        zIndex:
          item.type === 'selectedPartner'
            ? 30
            : item.type === 'pickup' || item.type === 'drop'
              ? 20
              : 10,
      });

      marker.addListener('click', () => {
        if (item.onClick) item.onClick();
        if (item.popupHtml && overlaysRef.current.infoWindow) {
          overlaysRef.current.infoWindow.setContent(item.popupHtml);
          overlaysRef.current.infoWindow.open(map, marker);
        }
      });

      overlaysRef.current.markers.push(marker);
    });
  }, [markers, polylines, status]);

  return (
    <div className={`relative bg-[#F4F6FA] ${className}`}>
      {/* Map Type Switcher */}
      <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-0.5 p-1 rounded-xl bg-white/95 backdrop-blur-md border border-[#EAECEF] shadow-[0_4px_14px_rgba(15,23,42,0.08)]">
        <Layers className="w-3.5 h-3.5 text-[#38479F] ml-1.5 mr-1" />
        {MAP_TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => setMapType(type.id)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${mapType === type.id
              ? 'bg-[#38479F] text-white shadow-2xs'
              : 'text-[#64748B] hover:text-[#15192C] hover:bg-[#F8F9FB]'
              }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Loading / Error State */}
      {status === 'loading' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F4F6FA] text-xs text-[#64748B] gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#38479F]" />
          <span>Loading Google Maps...</span>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F4F6FA] text-xs text-[#DC4C4C] gap-2 p-6 text-center">
          <AlertCircle className="w-5 h-5" />
          <p className="font-semibold">Google Maps could not be loaded</p>
          <p className="text-[11px] text-[#64748B]">{errorMsg}</p>
        </div>
      )}

      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
