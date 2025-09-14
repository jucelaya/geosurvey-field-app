
import React, { useState } from 'react';
import { AppState, Trip, PhotoNote, SyncStatus } from '../types';
import { PlayIcon, StopIcon, SyncIcon, ExportIcon, ListIcon, InfoIcon, ChevronDownIcon, ChevronUpIcon, CheckCircleIcon, XCircleIcon, ClockIcon } from './Icons';

interface SidebarProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
  trips: Trip[];
  photoNotes: PhotoNote[];
  onStartTrip: () => void;
  onEndTrip: () => void;
  onSync: () => void;
}

enum Tab {
  Trip = 'TRIP',
  Data = 'DATA',
}

const Sidebar: React.FC<SidebarProps> = ({ appState, setAppState, trips, photoNotes, onStartTrip, onEndTrip, onSync }) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Trip);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const pendingSyncCount = photoNotes.filter(p => p.sync_status === SyncStatus.Pending).length;

  const handleRouteSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setAppState(prev => ({...prev, activeRouteId: e.target.value}));
  };

  const getStatusIcon = (status: SyncStatus) => {
    switch (status) {
      case SyncStatus.Synced:
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case SyncStatus.Error:
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
    }
  };

  if (isCollapsed) {
    return (
      <div className="bg-gray-900 p-2 z-30">
        <button onClick={() => setIsCollapsed(false)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded">
            <ChevronUpIcon className="w-6 h-6 transform -rotate-90"/>
        </button>
      </div>
    );
  }

  return (
    <aside className="w-96 bg-gray-900 text-white flex flex-col h-screen p-4 z-30 shadow-2xl border-r border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-blue-400">GeoSurvey</h1>
        <button onClick={() => setIsCollapsed(true)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded">
          <ChevronDownIcon className="w-6 h-6 transform rotate-90"/>
        </button>
      </div>
      
      <div className="flex border-b border-gray-700 mb-4">
        <button onClick={() => setActiveTab(Tab.Trip)} className={`flex-1 py-2 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === Tab.Trip ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400'}`}>
            <InfoIcon className="w-5 h-5"/> Trip
        </button>
        <button onClick={() => setActiveTab(Tab.Data)} className={`flex-1 py-2 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === Tab.Data ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400'}`}>
            <ListIcon className="w-5 h-5"/> Data
        </button>
      </div>

      {activeTab === Tab.Trip && (
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Trip Control</h2>
          {appState.kmlData && (
            <div>
              <label htmlFor="route-select" className="block text-sm font-medium text-gray-400 mb-1">Active Route</label>
              <select 
                id="route-select" 
                value={appState.activeRouteId || ''} 
                onChange={handleRouteSelection}
                className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={appState.isTripActive}
              >
                {appState.kmlData.routes.map(route => (
                  <option key={route.id} value={route.id}>{route.name}</option>
                ))}
              </select>
            </div>
          )}

          {!appState.isTripActive ? (
            <button onClick={onStartTrip} className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              <PlayIcon className="w-5 h-5" /> Start Trip
            </button>
          ) : (
            <button onClick={onEndTrip} className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              <StopIcon className="w-5 h-5" /> End Trip
            </button>
          )}

          <div className="border-t border-gray-700 pt-4 mt-2">
            <h2 className="text-lg font-semibold mb-2">Sync & Export</h2>
            <button onClick={onSync} disabled={pendingSyncCount === 0} className="w-full flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed mb-2">
              <SyncIcon className="w-5 h-5" /> Sync ({pendingSyncCount})
            </button>
             <button onClick={() => setAppState(p => ({...p, isExportModalOpen: true}))} disabled={!appState.currentTrip && trips.length === 0} className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
              <ExportIcon className="w-5 h-5" /> Export Data
            </button>
          </div>
        </div>
      )}

      {activeTab === Tab.Data && (
        <div className="flex-1 flex flex-col overflow-y-auto">
            <h2 className="text-lg font-semibold mb-2">Captured Photos</h2>
            {photoNotes.length === 0 ? (
                <p className="text-gray-400 text-center mt-4">No photos captured yet. Start a trip and use the camera button.</p>
            ) : (
                <ul className="space-y-2">
                    {photoNotes.map(note => (
                        <li key={note.id} className="bg-gray-800 p-3 rounded-lg flex items-center gap-4">
                            <img src={note.photo_uri} alt="thumbnail" className="w-12 h-12 rounded-md object-cover"/>
                            <div className="flex-1">
                                <p className="font-semibold">{note.fields_custom.incidencia || 'Observation'}</p>
                                <p className="text-xs text-gray-400">{new Date(note.timestamp).toLocaleString()}</p>
                            </div>
                            {getStatusIcon(note.sync_status)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
