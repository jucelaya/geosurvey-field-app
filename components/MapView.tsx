
import React, { useState, useMemo } from 'react';
import { KMLData, GeolocationData, PhotoNote } from '../types';
import { MapPinIcon } from './Icons';

interface MapViewProps {
  kmlData: KMLData | null;
  activeRouteId: string | null;
  currentLocation: GeolocationData | null;
  photoNotes: PhotoNote[];
  onSelectPhoto: (photo: PhotoNote) => void;
}

// Helper to get bounding box of a set of coordinates
const getBounds = (coords: [number, number][]) => {
  if (coords.length === 0) return { minLon: -180, maxLon: 180, minLat: -90, maxLat: 90 };
  const lons = coords.map(c => c[0]);
  const lats = coords.map(c => c[1]);
  return {
    minLon: Math.min(...lons),
    maxLon: Math.max(...lons),
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
  };
};

// Helper to convert geo coords to screen percentage
const geoToScreen = (lon: number, lat: number, bounds: ReturnType<typeof getBounds>) => {
  const x = ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * 100;
  const y = (1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100;
  return { x, y };
};

const MapView: React.FC<MapViewProps> = ({ kmlData, activeRouteId, currentLocation, photoNotes, onSelectPhoto }) => {
  const bounds = useMemo(() => {
    if (!kmlData) return getBounds([]);
    const allCoords = kmlData.routes.flatMap(r => r.path);
    kmlData.placemarks.forEach(p => allCoords.push(p.coordinates));
    return getBounds(allCoords);
  }, [kmlData]);

  return (
    <div className="w-full h-full bg-gray-700 relative overflow-hidden">
      {/* Render Routes as SVG */}
      <svg className="w-full h-full absolute top-0 left-0" viewBox="0 0 100 100" preserveAspectRatio="none">
        {kmlData?.routes.map(route => {
          const points = route.path.map(p => {
            const { x, y } = geoToScreen(p[0], p[1], bounds);
            return `${x},${y}`;
          }).join(' ');
          
          const isActive = route.id === activeRouteId;
          return (
            <polyline
              key={route.id}
              points={points}
              fill="none"
              stroke={isActive ? route.style.color : '#9ca3af'} // Gray out inactive routes
              strokeWidth={isActive ? route.style.width / 5 : (route.style.width / 5) * 0.5}
              opacity={isActive ? 1 : 0.6}
            />
          );
        })}
      </svg>
      
      {/* Render Waypoints/Placemarks */}
      {kmlData?.placemarks.map(p => {
        const { x, y } = geoToScreen(p.coordinates[0], p.coordinates[1], bounds);
        return (
          <div 
            key={p.id} 
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <MapPinIcon className="w-5 h-5 text-yellow-400"/>
            <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                {p.name}
            </div>
          </div>
        );
      })}

      {/* Render Photo Notes */}
      {photoNotes.map(note => {
        const { x, y } = geoToScreen(note.lon, note.lat, bounds);
        return (
          <div 
            key={note.id} 
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            style={{ left: `${x}%`, top: `${y}%` }}
            onClick={() => onSelectPhoto(note)}
          >
            <div className="w-3 h-3 bg-cyan-400 rounded-full border-2 border-white"></div>
          </div>
        );
      })}

      {/* Render Current Location */}
      {currentLocation && (
        <div 
          className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-linear"
          style={{ left: `${geoToScreen(currentLocation.coords.longitude, currentLocation.coords.latitude, bounds).x}%`, top: `${geoToScreen(currentLocation.coords.longitude, currentLocation.coords.latitude, bounds).y}%` }}
        >
          <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white animate-pulse"></div>
        </div>
      )}
    </div>
  );
};

export default MapView;
