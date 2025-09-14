
import { useState, useEffect, useCallback } from 'react';
import { Trip, PhotoNote, SyncStatus } from '../types';

const TRIPS_KEY = 'geosrv_trips';
const PHOTOS_KEY = 'geosrv_photos';

export const useDB = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [photoNotes, setPhotoNotes] = useState<PhotoNote[]>([]);

  useEffect(() => {
    try {
      const storedTrips = localStorage.getItem(TRIPS_KEY);
      const storedPhotos = localStorage.getItem(PHOTOS_KEY);
      if (storedTrips) setTrips(JSON.parse(storedTrips));
      if (storedPhotos) setPhotoNotes(JSON.parse(storedPhotos));
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
    }
  }, []);

  const persistTrips = useCallback((newTrips: Trip[]) => {
    setTrips(newTrips);
    localStorage.setItem(TRIPS_KEY, JSON.stringify(newTrips));
  }, []);
  
  const persistPhotos = useCallback((newPhotos: PhotoNote[]) => {
    setPhotoNotes(newPhotos);
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(newPhotos));
  }, []);

  const addTrip = async (tripData: Omit<Trip, 'id' | 'start_ts' | 'end_ts'>): Promise<Trip> => {
    const newTrip: Trip = {
      ...tripData,
      id: `trip_${Date.now()}`,
      start_ts: Date.now(),
      end_ts: null,
    };
    persistTrips([...trips, newTrip]);
    return newTrip;
  };
  
  const updateTrip = async (updatedTrip: Trip): Promise<Trip> => {
    const newTrips = trips.map(t => t.id === updatedTrip.id ? updatedTrip : t);
    persistTrips(newTrips);
    return updatedTrip;
  };
  
  const addPhotoNote = async (photoData: Omit<PhotoNote, 'id'>): Promise<PhotoNote> => {
    const newPhoto: PhotoNote = {
      ...photoData,
      id: `photo_${Date.now()}`,
    };
    persistPhotos([...photoNotes, newPhoto]);
    return newPhoto;
  };
  
  const updatePhotoNoteSyncStatus = async (photoId: string, status: SyncStatus) => {
    const newPhotos = photoNotes.map(p => p.id === photoId ? { ...p, sync_status: status } : p);
    persistPhotos(newPhotos);
  };
  
  return { trips, photoNotes, addTrip, updateTrip, addPhotoNote, updatePhotoNoteSyncStatus };
};
