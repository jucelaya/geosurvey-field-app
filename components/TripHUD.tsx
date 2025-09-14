
import React, { useMemo } from 'react';
import { GeolocationData, Waypoint } from '../types';
import { CompassIcon, SpeedIcon, FlagIcon } from './Icons';

interface TripHUDProps {
  currentLocation: GeolocationData | null;
  nextWaypoint: Waypoint | null;
}

// Haversine formula to calculate distance
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // in metres
};

// Calculate bearing
const calculateBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const φ1 = lat1 * Math.PI/180;
    const λ1 = lon1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const λ2 = lon2 * Math.PI/180;
    const y = Math.sin(λ2 - λ1) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(λ2 - λ1);
    const θ = Math.atan2(y, x);
    return (θ * 180 / Math.PI + 360) % 360; // in degrees
}

const TripHUD: React.FC<TripHUDProps> = ({ currentLocation, nextWaypoint }) => {

  const navData = useMemo(() => {
    if (!currentLocation || !nextWaypoint) return null;
    const distance = calculateDistance(
      currentLocation.coords.latitude,
      currentLocation.coords.longitude,
      nextWaypoint.coordinates[1],
      nextWaypoint.coordinates[0]
    );
    const bearing = calculateBearing(
      currentLocation.coords.latitude,
      currentLocation.coords.longitude,
      nextWaypoint.coordinates[1],
      nextWaypoint.coordinates[0]
    );
    return { distance, bearing };
  }, [currentLocation, nextWaypoint]);
  
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gray-900 bg-opacity-80 p-3 rounded-lg shadow-lg text-white flex gap-6 z-20">
      <div className="flex items-center gap-2">
        <SpeedIcon className="w-6 h-6 text-blue-400" />
        <div>
          <span className="text-xs text-gray-400">Speed</span>
          <p className="font-bold text-lg">
            {currentLocation?.coords.speed ? (currentLocation.coords.speed * 3.6).toFixed(1) : '0.0'} km/h
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <FlagIcon className="w-6 h-6 text-green-400" />
        <div>
          <span className="text-xs text-gray-400">Next Pt. Dist.</span>
          <p className="font-bold text-lg">
            {navData ? (navData.distance / 1000).toFixed(2) : '--'} km
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <CompassIcon className="w-6 h-6 text-red-400" />
        <div>
          <span className="text-xs text-gray-400">Bearing</span>
          <p className="font-bold text-lg">
            {navData ? navData.bearing.toFixed(0) : '--'}°
          </p>
        </div>
      </div>
    </div>
  );
};

export default TripHUD;
