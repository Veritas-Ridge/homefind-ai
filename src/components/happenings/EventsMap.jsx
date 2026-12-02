import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Navigation, Maximize2 } from 'lucide-react';
import { categoryMeta, directionsUrl, formatEventDates, hasCoords } from '@/lib/localEvents';

// Round emoji pin, colored by category. The selected pin grows and gets a ring
// so it's easy to find after clicking an event in the list.
function createEventIcon(category, selected) {
  const { color, emoji } = categoryMeta(category);
  const size = selected ? 42 : 34;
  return L.divIcon({
    className: 'happenings-marker',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);background:${color};
      border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.35)${selected ? `,0 0 0 4px ${color}55` : ''};
      display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);font-size:${selected ? 18 : 15}px;line-height:1">${emoji}</span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

// Nearby pins merge into a numbered bubble until you zoom in. Brand ink with a
// white ring so it reads as different from the colored event pins.
function createClusterIcon(cluster) {
  const count = cluster.getChildCount();
  const size = count >= 100 ? 54 : count >= 25 ? 46 : 38;
  return L.divIcon({
    className: 'happenings-cluster',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:#12100D;color:#fff;border:3px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,.35),0 0 0 3px #C0392B55;
      display:flex;align-items:center;justify-content:center;
      font-weight:700;font-size:${count >= 100 ? 15 : 13}px;">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// Fit to the visible pins whenever the filtered set changes.
function FitToEvents({ points, fallbackCenter }) {
  const map = useMap();
  const key = points.map((p) => p.join(',')).join('|');
  useEffect(() => {
    if (points.length === 0) {
      map.setView(fallbackCenter, 11);
    } else if (points.length === 1) {
      map.setView(points[0], 13);
    } else {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 13 });
    }
  }, [key, map]);
  return null;
}

// Show and open the popup for the event picked in the list. If its pin is
// inside a cluster, zoom (or fan out a same-spot cluster) until it's visible.
function FocusSelected({ selectedId, markerRefs, clusterRef, events }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedId) return;
    const evt = events.find((e) => e.id === selectedId);
    const marker = markerRefs.current[selectedId];
    if (!evt || !marker || !hasCoords(evt)) return;
    const cluster = clusterRef.current;
    if (cluster && cluster.hasLayer(marker)) {
      cluster.zoomToShowLayer(marker, () => marker.openPopup());
    } else {
      map.flyTo([evt.latitude, evt.longitude], Math.max(map.getZoom(), 13), { duration: 0.6 });
      marker.openPopup();
    }
  }, [selectedId, events, map, markerRefs, clusterRef]);
  return null;
}

function RefitButton({ points }) {
  const map = useMap();
  if (points.length < 2) return null;
  return (
    <button
      type="button"
      onClick={() => map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 13 })}
      className="absolute top-3 right-3 z-[1000] bg-card rounded-lg shadow-md p-2 hover:bg-muted border border-border"
      title="Show all"
      aria-label="Show all events on the map"
    >
      <Maximize2 className="h-4 w-4 text-foreground" />
    </button>
  );
}

export default function EventsMap({ events, selectedId, onSelect, center, className = '' }) {
  const markerRefs = useRef({});
  const clusterRef = useRef(null);
  const mapped = useMemo(() => events.filter(hasCoords), [events]);
  const points = useMemo(() => mapped.map((e) => [Number(e.latitude), Number(e.longitude)]), [mapped]);

  return (
    <div className={`relative rounded-xl overflow-hidden border border-border shadow-lg bg-muted ${className}`}>
      <style>{`
        .happenings-marker, .happenings-cluster { background: transparent !important; border: none !important; }
        .happenings-popup .leaflet-popup-content-wrapper { border-radius: 12px; }
        .happenings-popup .leaflet-popup-content { margin: 12px 14px; width: 240px !important; }
      `}</style>

      <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToEvents points={points} fallbackCenter={center} />
        <FocusSelected selectedId={selectedId} markerRefs={markerRefs} clusterRef={clusterRef} events={mapped} />
        <RefitButton points={points} />

        <MarkerClusterGroup
          ref={clusterRef}
          chunkedLoading
          iconCreateFunction={createClusterIcon}
          showCoverageOnHover={false}
          spiderfyOnMaxZoom
          maxClusterRadius={50}
        >
          {mapped.map((evt) => {
            const meta = categoryMeta(evt.category);
            return (
              <Marker
                key={evt.id}
                position={[Number(evt.latitude), Number(evt.longitude)]}
                icon={createEventIcon(evt.category, evt.id === selectedId)}
                zIndexOffset={evt.id === selectedId ? 1000 : 0}
                ref={(m) => { if (m) markerRefs.current[evt.id] = m; }}
                eventHandlers={{ click: () => onSelect?.(evt.id) }}
              >
                <Popup className="happenings-popup">
                  <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: meta.color }}>
                    {meta.label}
                  </p>
                  <p className="font-bold text-foreground text-[15px] leading-snug mt-0.5">{evt.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatEventDates(evt)}{evt.hours ? ` · ${evt.hours}` : ''}</p>
                  {evt.address && (
                    <p className="text-xs text-foreground mt-1.5 flex gap-1">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0 mt-px" />
                      <span>{evt.address}</span>
                    </p>
                  )}
                  <a
                    href={directionsUrl(evt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                  >
                    <Navigation className="h-3.5 w-3.5" /> Directions
                  </a>
                </Popup>
              </Marker>
            );
          })}
        </MarkerClusterGroup>
      </MapContainer>

      {mapped.length === 0 && (
        <div className="absolute inset-0 z-[500] flex items-center justify-center pointer-events-none">
          <div className="bg-card/95 rounded-xl px-4 py-3 shadow text-center">
            <MapPin className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
            <p className="text-sm text-muted-foreground">Nothing to map for this filter</p>
          </div>
        </div>
      )}
    </div>
  );
}
