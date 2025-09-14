
export interface Waypoint {
  id: string;
  name: string;
  description: string;
  coordinates: [number, number]; // [lon, lat]
}

export interface Route {
  id: string;
  name: string;
  waypoints: Waypoint[];
  path: [number, number][]; // Array of [lon, lat]
  style: {
    color: string;
    width: number;
  };
}

export interface KMLData {
  fileName: string;
  routes: Route[];
  placemarks: Waypoint[];
}

export interface GeolocationData {
    timestamp: number;
    coords: {
        latitude: number;
        longitude: number;
        altitude: number | null;
        accuracy: number;
        altitudeAccuracy: number | null;
        heading: number | null;
        speed: number | null;
    };
}

export enum SyncStatus {
  Pending = 'PENDING',
  Synced = 'SYNCED',
  Error = 'ERROR',
}

export interface Trip {
  id: string;
  name: string;
  start_ts: number;
  end_ts: number | null;
  kmzName: string;
  routeId: string;
}

export interface PhotoNote {
  id: string;
  trip_id: string;
  waypoint_id?: string;
  lat: number;
  lon: number;
  alt: number | null;
  accuracy_m: number;
  heading: number | null;
  speed_mps: number | null;
  timestamp: number;
  fields_custom: { [key: string]: string };
  photo_uri: string; // Base64 data URL for simulation
  sync_status: SyncStatus;
}

export enum View {
    Home = 'HOME',
    Map = 'MAP',
}

export interface AppState {
    view: View;
    kmlData: KMLData | null;
    activeRouteId: string | null;
    isTripActive: boolean;
    currentTrip: Trip | null;
    isPhotoModalOpen: boolean;
    isExportModalOpen: boolean;
    selectedPhoto: PhotoNote | null;
}
