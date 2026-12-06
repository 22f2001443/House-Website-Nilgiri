// Map of a city's collection centres. Loaded with React.lazy from the city
// page, so Leaflet and its CSS stay out of every other page's bundle.
import React, { useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { directionsUrl, haversineKm } from '../../lib/warmth';
import './CentresMap.css';

// Static HTML only; centre data never goes into the icon markup.
const makePin = (extraClass) =>
  L.divIcon({
    className: `wm-pin ${extraClass}`,
    html: '<span class="wm-pin-shape"></span>',
    iconSize: [28, 36],
    iconAnchor: [14, 34],
    popupAnchor: [0, -30],
  });
const activePin = makePin('');
const fullPin = makePin('wm-pin-full');

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

// Re-frames the map when the set of points changes (e.g. while searching).
const FitToPoints = ({ pointsKey, animate }) => {
  const map = useMap();
  useEffect(() => {
    if (!pointsKey) return;
    const points = pointsKey.split('|').map((p) => p.split(',').map(Number));
    if (points.length === 1) {
      map.setView(points[0], 14, { animate });
    } else {
      // Extra room top-left for the zoom buttons and the pins, which rise above their point.
      map.fitBounds(points, {
        paddingTopLeft: [56, 56],
        paddingBottomRight: [40, 28],
        maxZoom: 15,
        animate,
      });
    }
  }, [map, pointsKey, animate]);
  return null;
};

const CentresMap = ({ city, items, userLocation }) => {
  const reduceMotion = prefersReducedMotion();
  const touch = isTouch();
  // Show "you are here" only when it is near this city.
  const showUser = userLocation && haversineKm(userLocation, city) < 40;

  const points = items.map(({ centre }) => `${centre.lat},${centre.lng}`);
  if (showUser) points.push(`${userLocation.lat},${userLocation.lng}`);

  return (
    <div className="wm-map-wrap" role="region" aria-label={`Map of collection centres in ${city.name}`}>
      <MapContainer
        center={[city.lat, city.lng]}
        zoom={11}
        className="wm-map"
        scrollWheelZoom={false}
        dragging={!touch}
        touchZoom
        zoomAnimation={!reduceMotion}
        fadeAnimation={!reduceMotion}
        markerZoomAnimation={!reduceMotion}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <FitToPoints pointsKey={points.join('|')} animate={!reduceMotion} />

        {items.map(({ centre, km }) => {
          const title = centre.name || centre.address;
          return (
            <Marker
              key={centre.id}
              position={[centre.lat, centre.lng]}
              icon={centre.status === 'full' ? fullPin : activePin}
              title={title}
            >
              <Popup>
                <p className="wm-popup-title">
                  {title}
                  {centre.status === 'full' && <span className="wm-popup-full"> · Full</span>}
                </p>
                {centre.area && <p className="wm-popup-line">{centre.area}</p>}
                {centre.timings && <p className="wm-popup-line">{centre.timings}</p>}
                {km !== null && km !== undefined && (
                  <p className="wm-popup-line">≈ {km < 10 ? km.toFixed(1) : Math.round(km)} km away</p>
                )}
                <p className="wm-popup-links">
                  <a href={directionsUrl(centre, city.name)} target="_blank" rel="noopener noreferrer">
                    Directions
                  </a>
                  <a href={`#wm-centre-${centre.id}`}>See details</a>
                </p>
              </Popup>
            </Marker>
          );
        })}

        {showUser && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={8}
            pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#3b82f6', fillOpacity: 1 }}
          >
            <Popup>You are here</Popup>
          </CircleMarker>
        )}
      </MapContainer>
      {touch && <p className="wm-map-hint">Use two fingers to move or zoom the map.</p>}
    </div>
  );
};

export default CentresMap;
