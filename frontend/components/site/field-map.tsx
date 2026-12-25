'use client';

import { useEffect, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FIELDS, MOCK_FIELD_HEALTH, STRESS_CLASS_COLORS } from '@/lib/mock-data';

/** Renders sample-field markers on an OpenStreetMap basemap (client-only, no SSR). */
export function FieldMap() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let map: LeafletMap | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled) return;

      map = L.map('field-map', {
        center: [29.156, 75.722],
        zoom: 13,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      FIELDS.forEach((f) => {
        const health = MOCK_FIELD_HEALTH.find((h) => h.fieldId === f.id);
        const color = health ? STRESS_CLASS_COLORS[health.stressClass] : '#16a34a';

        const marker = L.circleMarker([f.lat, f.lng], {
          radius: 11,
          color,
          weight: 3,
          fillColor: color,
          fillOpacity: 0.55,
        }).addTo(map!);

        marker.bindTooltip(f.name, { direction: 'top', offset: [0, -12] });
        marker.bindPopup(
          `<div style="min-width:190px;font-family:inherit">
            <strong>${f.name}</strong><br/>
            <span style="color:#52525b;font-size:12px">Wheat · ${f.variety} · ${f.areaHectares} ha</span>
            <hr style="margin:6px 0;border:none;border-top:1px solid #e4e4e7"/>
            <span style="font-size:12px;color:#52525b">Coordinates: ${f.lat.toFixed(4)}, ${f.lng.toFixed(4)}</span><br/>
            ${health ? `<span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;color:${color};background:${color}14;border:1px solid ${color}">${health.stressClass} · NDVI ${health.ndvi.toFixed(2)}</span>` : ''}
            <br/><em style="font-size:10px;color:#a1a1aa">Mock status — demonstration only</em>
          </div>`
        );
      });

      setReady(true);
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div
      id="field-map"
      className="h-[480px] w-full rounded-lg"
      role="application"
      aria-label="Interactive map of sample wheat fields"
      aria-busy={!ready}
    />
  );
}
