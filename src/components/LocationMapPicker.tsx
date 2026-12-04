import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, MapPin, Search } from 'lucide-react';

export interface PickedLocation {
  lat: number;
  lng: number;
  streetArea?: string;
  city?: string;
  pinCode?: string;
  formattedAddress?: string;
}

interface LocationMapPickerProps {
  lat: number;
  lng: number;
  onLocationChange: (loc: PickedLocation) => void;
}

const OLIVE_PIN_ICON = L.divIcon({
  className: 'ssv-leaflet-pin',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#3A5A32;border:3px solid #FFFFFF;box-shadow:0 6px 16px rgba(31,51,27,0.45);color:#FFFFFF;">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
  </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

export function LocationMapPicker({
  lat,
  lng,
  onLocationChange,
}: LocationMapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [statusLabel, setStatusLabel] = useState('Drag pin or tap map for exact location');

  const reverseGeocode = async (targetLat: number, targetLng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${targetLat}&lon=${targetLng}&addressdetails=1`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('Reverse geocode failed');
      const data = await res.json();
      const addr = data.address || {};
      const areaParts = [
        addr.neighbourhood || addr.suburb || addr.road || addr.residential,
        addr.city_district || addr.suburb,
      ].filter(Boolean);
      const uniqueArea = [...new Set(areaParts)].join(', ');
      const cityVal = addr.city || addr.town || addr.state_district || 'Hyderabad';
      const pinVal = addr.postcode || '';

      setStatusLabel(data.display_name ? data.display_name.slice(0, 72) : `${targetLat}, ${targetLng}`);
      onLocationChange({
        lat: Number(targetLat.toFixed(5)),
        lng: Number(targetLng.toFixed(5)),
        streetArea: uniqueArea || undefined,
        city: cityVal,
        pinCode: pinVal || undefined,
        formattedAddress: data.display_name,
      });
    } catch {
      setStatusLabel(`Pinned at ${targetLat.toFixed(5)}, ${targetLng.toFixed(5)}`);
      onLocationChange({
        lat: Number(targetLat.toFixed(5)),
        lng: Number(targetLng.toFixed(5)),
      });
    }
  };

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: OLIVE_PIN_ICON,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      reverseGeocode(pos.lat, pos.lng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    window.setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setStatusLabel('Geolocation not supported by this browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([nextLat, nextLng]);
          mapRef.current.flyTo([nextLat, nextLng], 16, { duration: 0.8 });
        }
        reverseGeocode(nextLat, nextLng);
        setLocating(false);
      },
      () => {
        setStatusLabel('Location permission denied — tap map to pin manually');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleSearchArea = async () => {
    const q = searchText.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          q.toLowerCase().includes('hyderabad') ? q : `${q}, Hyderabad`
        )}&limit=1`
      );
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        const nextLat = parseFloat(list[0].lat);
        const nextLng = parseFloat(list[0].lon);
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([nextLat, nextLng]);
          mapRef.current.flyTo([nextLat, nextLng], 16, { duration: 0.8 });
        }
        await reverseGeocode(nextLat, nextLng);
      } else {
        setStatusLabel('Area not found — try dragging the pin on map');
      }
    } catch {
      setStatusLabel('Search failed — drag pin on map');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl bg-[#FAF8F3] px-3 py-2 border border-[#3A5A32]/15">
          <Search className="h-3.5 w-3.5 text-[#4A7031] shrink-0" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchArea();
              }
            }}
            placeholder="Search area or PIN (e.g. Madhapur 500081)"
            className="w-full bg-transparent text-xs font-semibold text-[#1F331B] outline-none"
          />
          <button
            type="button"
            onClick={handleSearchArea}
            disabled={searching}
            className="rounded-lg bg-[#3A5A32] px-2.5 py-1 text-[10px] font-extrabold text-white cursor-pointer disabled:opacity-60"
          >
            {searching ? '...' : 'Find'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleUseGPS}
          disabled={locating}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EDF2E7] hover:bg-[#3A5A32] hover:text-white px-3.5 py-2 text-xs font-extrabold text-[#3A5A32] border border-[#4A7031]/20 transition cursor-pointer"
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span>{locating ? 'Getting GPS...' : 'Exact GPS Location'}</span>
        </button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[#3A5A32]/15 shadow-sm">
        <div ref={mapContainerRef} className="h-56 sm:h-64 w-full z-0" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F1EA] px-3 py-2 text-[11px]">
        <span className="flex items-center gap-1.5 font-semibold text-[#1F331B] truncate max-w-[75%]">
          <MapPin className="h-3.5 w-3.5 text-[#4A7031] shrink-0" />
          <span className="truncate">{statusLabel}</span>
        </span>
        <span className="font-mono font-bold text-[#3A5A32] text-[10px]">
          {lat.toFixed(4)}, {lng.toFixed(4)}
        </span>
      </div>
    </div>
  );
}
