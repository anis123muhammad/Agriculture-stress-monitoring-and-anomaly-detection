'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER: [number, number] = [31.4300, 73.0700]; // Faisalabad / UAF area; user can move the pin.

export function LocationPicker({ value, onChange }: { value: { lat: number; lng: number } | null; onChange: (point: { lat: number; lng: number }) => void }) {
  const reactId = useId();
  const elementId = useRef(`location-picker-${reactId.replace(/:/g, '')}`);
  const [ready, setReady] = useState(false);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const callback = useRef(onChange);
  callback.current = onChange;
  const point = useRef(value);
  point.current = value;

  useEffect(() => {
    let map: LeafletMap | null = null;
    let marker: Marker | null = null;
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled) return;
      map = L.map(elementId.current, { center: point.current ? [point.current.lat, point.current.lng] : DEFAULT_CENTER, zoom: 13, scrollWheelZoom: false });
      mapRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
      const setPin = (lat: number, lng: number) => {
        if (!map) return;
        if (marker) marker.setLatLng([lat, lng]); else marker = L.marker([lat, lng]).addTo(map);
        markerRef.current = marker;
        callback.current({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
      };
      map.on('click', (event) => setPin(event.latlng.lat, event.latlng.lng));
      if (point.current) { marker = L.marker([point.current.lat, point.current.lng]).addTo(map); markerRef.current = marker; }
      setReady(true);
    })();
    return () => { cancelled = true; map?.remove(); mapRef.current = null; markerRef.current = null; };
  }, []);

  useEffect(() => {
    if (!value || !mapRef.current) return;
    if (markerRef.current) markerRef.current.setLatLng([value.lat, value.lng]);
    else {
      import('leaflet').then(({ default: L }) => {
        if (mapRef.current && !markerRef.current) markerRef.current = L.marker([value.lat, value.lng]).addTo(mapRef.current);
      });
    }
    mapRef.current.setView([value.lat, value.lng], Math.max(mapRef.current.getZoom(), 13));
  }, [value?.lat, value?.lng]);

  return <div id={elementId.current} className="h-[360px] w-full rounded-lg" role="application" aria-label="Click map to select field location" aria-busy={!ready}/>;
}
