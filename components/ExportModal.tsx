
import React, { useState } from 'react';
import { Trip, PhotoNote } from '../types';
import { generateCSV, generateGeoJSON, generatePDFSummary } from '../services/exportService';
import { XIcon, DownloadIcon } from './Icons';
import { summarizeTripWithGemini } from '../services/geminiService';

interface ExportModalProps {
  trip: Trip | undefined | null;
  photoNotes: PhotoNote[];
  onClose: () => void;
}

type ExportFormat = 'csv' | 'geojson' | 'pdf';

const ExportModal: React.FC<ExportModalProps> = ({ trip, photoNotes, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleExport = async (format: ExportFormat) => {
    if (!trip) return;
    setIsProcessing(true);

    let blob: Blob;
    let filename: string;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

    try {
        switch (format) {
          case 'csv':
            const csvData = generateCSV(photoNotes);
            blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
            filename = `trip_${trip.id}_${timestamp}.csv`;
            break;
          case 'geojson':
            const geojsonData = generateGeoJSON(photoNotes);
            blob = new Blob([geojsonData], { type: 'application/geo+json;charset=utf-8;' });
            filename = `trip_${trip.id}_${timestamp}.geojson`;
            break;
          case 'pdf':
            const summary = await summarizeTripWithGemini(photoNotes);
            const pdfData = generatePDFSummary(trip, photoNotes, summary);
            blob = new Blob([pdfData], { type: 'text/plain;charset=utf-8;' });
            filename = `trip_summary_${trip.id}_${timestamp}.txt`; // Simulating PDF with text file
            break;
        }

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Export failed", error);
        alert(`Export failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4">
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Export Data</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-gray-300 mb-4">Select a format to download the data for the current trip ({photoNotes.length} photos).</p>
          <div className="space-y-3">
            <button onClick={() => handleExport('csv')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600">
              <DownloadIcon className="w-5 h-5"/> Export as CSV
            </button>
            <button onClick={() => handleExport('geojson')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600">
              <DownloadIcon className="w-5 h-5"/> Export as GeoJSON
            </button>
            <button onClick={() => handleExport('pdf')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600">
              <DownloadIcon className="w-5 h-5"/> PDF Summary (with Gemini AI)
            </button>
          </div>
          {isProcessing && <p className="text-center mt-4 text-yellow-400 animate-pulse">Processing...</p>}
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
