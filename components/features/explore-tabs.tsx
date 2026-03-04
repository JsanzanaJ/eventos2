'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';

type Item = { id: string; title: string; address: string; lat: number; lng: number; category: string };

export function ExploreTabs() {
  const [tab, setTab] = useState<'mapa' | 'lista'>('mapa');
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    fetch('/api/events').then((r) => r.json()).then((d) => setItems(d.items ?? []));
  }, []);

  useEffect(() => {
    if (tab !== 'mapa') return;
    let map: any;
    (async () => {
      const L = await import('leaflet');
      await import('leaflet.markercluster');
      const container = document.getElementById('map');
      if (!container || (container as any)._leaflet_id) return;
      map = L.map('map').setView([-39.8142, -73.2459], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OSM' }).addTo(map);
      const markers = (L as any).markerClusterGroup();
      items.forEach((item) => markers.addLayer(L.marker([item.lat, item.lng]).bindPopup(`<b>${item.title}</b><br/>${item.address}`)));
      map.addLayer(markers);
    })();
    return () => map?.remove();
  }, [tab, items]);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button onClick={() => setTab('mapa')} className="rounded border px-3 py-1">Mapa</button>
        <button onClick={() => setTab('lista')} className="rounded border px-3 py-1">Lista</button>
      </div>
      {tab === 'mapa' ? (
        <Card>
          <div id="map" className="h-[420px] w-full rounded" />
        </Card>
      ) : (
        <div className="space-y-2">
          {items.map((event) => (
            <Card key={event.id}>
              <p className="text-xs text-slate-500">{event.category}</p>
              <p className="font-medium">{event.title}</p>
              <p className="text-sm text-slate-600">{event.address}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
