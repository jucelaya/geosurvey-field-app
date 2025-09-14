
import React, { useState } from 'react';
import { GeolocationData } from '../types';
import { XIcon, CheckIcon } from './Icons';

interface PhotoCaptureModalProps {
  onClose: () => void;
  onSave: (formData: { [key: string]: string }, photoData: string) => void;
  currentLocation: GeolocationData | null;
}

const PhotoCaptureModal: React.FC<PhotoCaptureModalProps> = ({ onClose, onSave, currentLocation }) => {
  const [formData, setFormData] = useState({
    tipo_via: 'Asfaltada',
    estado: 'Bueno',
    incidencia: '',
    severidad: 'Baja',
    comentario: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    // In a real app, this would be a real image URI. Here we use a placeholder.
    const placeholderPhotoData = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23666'/%3E%3Ctext x='50' y='55' font-family='Arial' font-size='12' fill='white' text-anchor='middle'%3EPhoto%3C/text%3E%3C/svg%3E";
    onSave(formData, placeholderPhotoData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Register Photo</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          {/* Simulated Camera View */}
          <div className="bg-black h-48 rounded-md flex items-center justify-center text-gray-500 mb-4">
            Camera Preview
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
            <p><strong className="text-gray-400">Lat:</strong> {currentLocation?.coords.latitude.toFixed(6)}</p>
            <p><strong className="text-gray-400">Lon:</strong> {currentLocation?.coords.longitude.toFixed(6)}</p>
            <p><strong className="text-gray-400">Accuracy:</strong> {currentLocation?.coords.accuracy.toFixed(1)} m</p>
            <p><strong className="text-gray-400">Heading:</strong> {currentLocation?.coords.heading?.toFixed(0) ?? 'N/A'}°</p>
          </div>
          
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300">Issue Type</label>
              <input type="text" name="incidencia" value={formData.incidencia} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300">Road Type</label>
                  <select name="tipo_via" value={formData.tipo_via} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                    <option>Asfaltada</option>
                    <option>Afirmado</option>
                    <option>Trocha</option>
                  </select>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-300">Severity</label>
                  <select name="severidad" value={formData.severidad} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                    <option>Baja</option>
                    <option>Media</option>
                    <option>Alta</option>
                  </select>
                </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300">Comments</label>
              <textarea name="comentario" value={formData.comentario} onChange={handleChange} rows={3} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
          </form>
        </div>

        <div className="p-4 bg-gray-800 border-t border-gray-700 mt-auto">
          <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
            <CheckIcon className="w-6 h-6" /> Save Photo Note
          </button>
        </div>
      </div>
    </div>
  );
};

export default PhotoCaptureModal;
