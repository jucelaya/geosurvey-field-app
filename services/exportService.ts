
import { Trip, PhotoNote } from '../types';

export const generateCSV = (photoNotes: PhotoNote[]): string => {
  if (photoNotes.length === 0) return '';
  
  const customFields = Object.keys(photoNotes[0]?.fields_custom || {});
  const headers = ['id', 'trip_id', 'timestamp', 'lat', 'lon', 'alt', 'accuracy_m', ...customFields, 'sync_status'];
  
  let csvContent = headers.join(',') + '\n';
  
  photoNotes.forEach(note => {
    const row = [
      note.id,
      note.trip_id,
      new Date(note.timestamp).toISOString(),
      note.lat,
      note.lon,
      note.alt,
      note.accuracy_m,
      ...customFields.map(field => `"${note.fields_custom[field] || ''}"`),
      note.sync_status
    ];
    csvContent += row.join(',') + '\n';
  });
  
  return csvContent;
};

export const generateGeoJSON = (photoNotes: PhotoNote[]): string => {
  const features = photoNotes.map(note => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [note.lon, note.lat, note.alt || 0]
    },
    properties: {
      ...note.fields_custom,
      id: note.id,
      trip_id: note.trip_id,
      timestamp: new Date(note.timestamp).toISOString(),
      accuracy_m: note.accuracy_m,
      heading: note.heading,
      speed_mps: note.speed_mps,
      sync_status: note.sync_status
    }
  }));
  
  const geojson = {
    type: 'FeatureCollection',
    features: features
  };
  
  return JSON.stringify(geojson, null, 2);
};

export const generatePDFSummary = (trip: Trip, photoNotes: PhotoNote[], geminiSummary: string): string => {
    // This is a simulation. A real implementation would use a library like jsPDF.
    // For this example, we'll return a formatted text string.
    let content = `
=========================================
      TRIP SUMMARY REPORT
=========================================

Trip Name: ${trip.name}
KMZ File: ${trip.kmzName}
Date: ${new Date(trip.start_ts).toLocaleDateString()}
Duration: ${((trip.end_ts || Date.now()) - trip.start_ts) / 60000} minutes
Photos Taken: ${photoNotes.length}

-----------------------------------------
      AI-Powered Summary (Gemini)
-----------------------------------------

${geminiSummary}

-----------------------------------------
      DETAILED OBSERVATIONS
-----------------------------------------
`;

photoNotes.forEach((note, index) => {
    content += `
Observation #${index + 1}
Timestamp: ${new Date(note.timestamp).toLocaleString()}
Location: (${note.lat.toFixed(6)}, ${note.lon.toFixed(6)})
Issue: ${note.fields_custom.incidencia || 'N/A'}
Severity: ${note.fields_custom.severidad || 'N/A'}
Comment: ${note.fields_custom.comentario || 'N/A'}
---
`;
});

return content;
}
