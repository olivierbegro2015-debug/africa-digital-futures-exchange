/// <reference types="google.maps" />
// Source: Google Maps Platform Code Assist
// Loader and marker follow Lovable's connector rules (no Places library or unconfigured map ID).
import { useEffect, useRef, useState } from "react";

declare global { interface Window { edfeInitializeMap?: () => void; } }
let loading: Promise<void> | null = null;
function loadMaps(): Promise<void> {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (loading) return loading;
  const key = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY'];
  const channel = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID'];
  if (!key || !channel) return Promise.reject(new Error("Google Maps non configuré."));
  loading = new Promise<void>((resolve, reject) => {
    window.edfeInitializeMap = () => resolve();
    const script = document.createElement("script");
    const query = new URLSearchParams({ key, channel, loading: "async", callback: "edfeInitializeMap", language: "fr", region: "CI", v: "weekly" });
    script.src = `https://maps.googleapis.com/maps/api/js?${query}`; script.async = true;
    script.onerror = () => { loading = null; script.remove(); reject(new Error("La carte n’a pas pu être chargée.")); };
    document.head.append(script);
  });
  return loading;
}

export function LocationMap({ position, onSelect, readOnly = false }: { position: { lat: number; lng: number }; onSelect: (position: { lat: number; lng: number }) => void; readOnly?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const marker = useRef<google.maps.Marker | null>(null);
  const select = useRef(onSelect); select.current = onSelect;
  const firstPosition = useRef(position);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true; const listeners: google.maps.MapsEventListener[] = [];
    void loadMaps().then(() => {
      if (!active || !container.current) return;
      map.current = new google.maps.Map(container.current, { center: firstPosition.current, zoom: 17, mapTypeId: "roadmap", gestureHandling: "cooperative", clickableIcons: false, streetViewControl: false, mapTypeControl: true });
      marker.current = new google.maps.Marker({ map: map.current, position: firstPosition.current, draggable: !readOnly, title: "Lieu d’activité déclaré" });
      if (!readOnly) {
        listeners.push(map.current.addListener("click", (event: google.maps.MapMouseEvent) => { if (event.latLng) select.current(event.latLng.toJSON()); }));
        listeners.push(marker.current.addListener("dragend", (event: google.maps.MapMouseEvent) => { if (event.latLng) select.current(event.latLng.toJSON()); }));
      }
    }).catch((e: unknown) => { if (active) setError(e instanceof Error ? e.message : "Carte indisponible."); });
    return () => { active = false; listeners.forEach((listener) => listener.remove()); marker.current?.setMap(null); map.current = null; marker.current = null; };
  }, [readOnly]);
  useEffect(() => { marker.current?.setPosition(position); map.current?.panTo(position); }, [position.lat, position.lng]);
  return <div><div ref={container} className="h-80 w-full rounded-md border border-border bg-secondary" aria-label="Carte du lieu d’activité" />{error ? <p role="alert" className="mt-2 text-sm text-destructive">{error} Vous pouvez saisir les coordonnées manuellement.</p> : null}</div>;
}