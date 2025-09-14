
import React, { useState, useEffect, useCallback } from 'react';
import { KMLData, Trip, PhotoNote, GeolocationData, SyncStatus, AppState, View } from './types';
import { useKMLParser } from './hooks/useKMLParser';
import { useGeolocation } from './hooks/useGeolocation';
import { useDB } from './hooks/useDB';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import FileUpload from './components/FileUpload';
import TripHUD from './components/TripHUD';
import PhotoCaptureModal from './components/PhotoCaptureModal';
import ExportModal from './components/ExportModal';
import { Notification, NotificationType } from './components/Notification';
import { CameraIcon, MapPinIcon } from './components/Icons';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    view: View.Home,
    kmlData: null,
    activeRouteId: null,
    isTripActive: false,
    currentTrip: null,
    isPhotoModalOpen: false,
    isExportModalOpen: false,
    selectedPhoto: null,
  });
  const [notification, setNotification] = useState<{ message: string; type: NotificationType } | null>(null);

  const { trips, photoNotes, addTrip, updateTrip, addPhotoNote, updatePhotoNoteSyncStatus } = useDB();
  const { kmlData, parseKML, error: kmlError } = useKMLParser();
  const { location, error: geoError } = useGeolocation(appState.isTripActive);

  useEffect(() => {
    if (kmlData) {
      setAppState(prev => ({ 
        ...prev, 
        kmlData, 
        view: View.Map,
        activeRouteId: kmlData.routes[0]?.id || null 
      }));
      showNotification('KMZ/KML loaded successfully!', 'success');
    }
  }, [kmlData]);

  useEffect(() => {
    if (kmlError) showNotification(`KML Error: ${kmlError}`, 'error');
    if (geoError) showNotification(`Location Error: ${geoError}`, 'error');
  }, [kmlError, geoError]);

  const showNotification = (message: string, type: NotificationType) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFileUpload = (file: File) => {
    parseKML(file);
  };

  const handleStartTrip = async () => {
    if (!appState.kmlData) {
      showNotification('Please load a KMZ/KML file first.', 'warning');
      return;
    }
    const newTrip = await addTrip({
      name: `Trip ${new Date().toLocaleString()}`,
      kmzName: appState.kmlData.fileName,
      routeId: appState.activeRouteId || '',
    });
    setAppState(prev => ({ ...prev, isTripActive: true, currentTrip: newTrip }));
    showNotification('Trip started!', 'info');
  };

  const handleEndTrip = async () => {
    if (appState.currentTrip) {
      await updateTrip({ ...appState.currentTrip, end_ts: Date.now() });
    }
    setAppState(prev => ({ ...prev, isTripActive: false, currentTrip: null }));
    showNotification('Trip ended. You can now export your data.', 'info');
  };

  const handleSavePhoto = async (formData: { [key: string]: string }, photoData: string) => {
    if (!appState.currentTrip || !location) {
        showNotification('Cannot save photo. No active trip or location data.', 'error');
        return;
    }
    await addPhotoNote({
      trip_id: appState.currentTrip.id,
      lat: location.coords.latitude,
      lon: location.coords.longitude,
      alt: location.coords.altitude,
      accuracy_m: location.coords.accuracy,
      heading: location.coords.heading,
      speed_mps: location.coords.speed,
      timestamp: Date.now(),
      fields_custom: formData,
      photo_uri: photoData, // In a real app, this would be a file URI
      sync_status: SyncStatus.Pending,
    });
    setAppState(prev => ({...prev, isPhotoModalOpen: false}));
    showNotification('Photo saved successfully!', 'success');
  };

  const handleSync = async () => {
    showNotification('Syncing data...', 'info');
    const pendingNotes = photoNotes.filter(p => p.sync_status === SyncStatus.Pending);
    // Simulate network request
    for (const note of pendingNotes) {
        await new Promise(res => setTimeout(res, 300));
        const success = Math.random() > 0.2; // 80% success rate
        updatePhotoNoteSyncStatus(note.id, success ? SyncStatus.Synced : SyncStatus.Error);
    }
    showNotification('Sync complete!', 'success');
  };

  const getNextWaypoint = () => {
    if (!location || !appState.kmlData || !appState.activeRouteId) return null;
    const activeRoute = appState.kmlData.routes.find(r => r.id === appState.activeRouteId);
    if (!activeRoute) return null;
    // Simple logic: find the next unvisited waypoint. In a real app, this would be more complex.
    return activeRoute.waypoints[0] || null;
  }

  const renderContent = () => {
    if (appState.view === View.Home) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <MapPinIcon className="w-24 h-24 text-blue-500 mb-4" />
          <h1 className="text-4xl font-bold mb-2">GeoSurvey Field App</h1>
          <p className="text-lg text-gray-400 mb-8">Load a KMZ/KML file to begin your survey.</p>
          <FileUpload onFileUpload={handleFileUpload} />
        </div>
      );
    }

    return (
      <div className="flex h-screen w-screen overflow-hidden">
        <Sidebar 
          appState={appState}
          setAppState={setAppState}
          trips={trips}
          photoNotes={photoNotes}
          onStartTrip={handleStartTrip}
          onEndTrip={handleEndTrip}
          onSync={handleSync}
        />
        <main className="flex-1 relative bg-gray-800">
          <MapView 
            kmlData={appState.kmlData} 
            activeRouteId={appState.activeRouteId}
            currentLocation={location} 
            photoNotes={photoNotes}
            onSelectPhoto={(photo) => setAppState(p => ({...p, selectedPhoto: photo}))}
          />
          {appState.isTripActive && (
            <>
              <TripHUD currentLocation={location} nextWaypoint={getNextWaypoint()} />
              <button 
                onClick={() => setAppState(p => ({...p, isPhotoModalOpen: true}))}
                className="absolute bottom-8 right-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg flex items-center justify-center z-20"
                aria-label="Take Photo"
              >
                <CameraIcon className="w-8 h-8" />
              </button>
            </>
          )}
        </main>
      </div>
    );
  };
  
  return (
    <div className="font-sans">
      {renderContent()}
      {appState.isPhotoModalOpen && (
        <PhotoCaptureModal
          onClose={() => setAppState(p => ({...p, isPhotoModalOpen: false}))}
          onSave={handleSavePhoto}
          currentLocation={location}
        />
      )}
      {appState.isExportModalOpen && appState.currentTrip && (
        <ExportModal
          trip={trips.find(t => t.id === appState.currentTrip?.id)}
          photoNotes={photoNotes.filter(p => p.trip_id === appState.currentTrip?.id)}
          onClose={() => setAppState(p => ({...p, isExportModalOpen: false}))}
        />
      )}
      {notification && <Notification message={notification.message} type={notification.type} onDismiss={() => setNotification(null)} />}
    </div>
  );
};

export default App;
