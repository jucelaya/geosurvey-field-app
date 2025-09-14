
import { useState, useEffect, useRef } from 'react';
import { GeolocationData } from '../types';
import { GPS_ACCURACY_THRESHOLD } from '../constants';

export const useGeolocation = (enabled: boolean) => {
  const [location, setLocation] = useState<GeolocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (enabled) {
      // Simulate GPS updates for development
      let mockLat = 40.7128;
      let mockLon = -74.0060;

      intervalRef.current = window.setInterval(() => {
        mockLat += 0.0001 * (Math.random() - 0.5);
        mockLon += 0.0001 * (Math.random() - 0.5);
        
        const newLocation: GeolocationData = {
          timestamp: Date.now(),
          coords: {
            latitude: mockLat,
            longitude: mockLon,
            altitude: 10 + Math.random() * 5,
            accuracy: 5 + Math.random() * 10,
            altitudeAccuracy: 5,
            heading: Math.random() * 360,
            speed: 10 + Math.random() * 5, // meters per second
          }
        };

        if (newLocation.coords.accuracy < GPS_ACCURACY_THRESHOLD) {
          setLocation(newLocation);
          setError(null);
        } else {
          setError(`Poor signal. Accuracy is ${newLocation.coords.accuracy.toFixed(0)}m`);
        }
      }, 2000);

    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled]);

  return { location, error };
};
