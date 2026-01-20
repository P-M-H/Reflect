import React, { useRef, useState, useEffect } from 'react';
import { PhotoAttachment } from '../types';
import { generateImageCaption } from '../services/geminiService';
import * as googlePhotosService from '../services/googlePhotosService';

interface PhotoGalleryProps {
  photos: PhotoAttachment[];
  onUpdate: (photos: PhotoAttachment[]) => void;
}

const PhotoGallery: React.FC<PhotoGalleryProps> = ({ photos, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzingIds, setAnalyzingIds] = useState<Set<string>>(new Set());
  
  // Google Photos State
  const [gpConnected, setGpConnected] = useState(false);
  const [showGpPicker, setShowGpPicker] = useState(false);
  const [gpLoading, setGpLoading] = useState(false);
  const [gpLibrary, setGpLibrary] = useState<googlePhotosService.GooglePhotoItem[]>([]);
  const [selectedGpIds, setSelectedGpIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setGpConnected(googlePhotosService.isConnected());
  }, []);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newPhotos: PhotoAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      await new Promise<void>((resolve) => {
        reader.onload = (e) => {
          if (e.target?.result) {
            newPhotos.push({
              id: Date.now().toString() + Math.random().toString(),
              url: e.target.result as string,
              caption: ''
            });
          }
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }

    onUpdate([...photos, ...newPhotos]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzePhoto = async (photo: PhotoAttachment) => {
    setAnalyzingIds(prev => new Set(prev).add(photo.id));
    
    const caption = await generateImageCaption(photo.url);
    
    const updatedPhotos = photos.map(p => 
      p.id === photo.id ? { ...p, caption, aiAnalysis: caption } : p
    );
    
    onUpdate(updatedPhotos);
    setAnalyzingIds(prev => {
      const next = new Set(prev);
      next.delete(photo.id);
      return next;
    });
  };

  const removePhoto = (id: string) => {
    onUpdate(photos.filter(p => p.id !== id));
  };

  // --- Google Photos Handlers ---

  const handleGooglePhotosClick = async () => {
    if (!gpConnected) {
      // Connect flow
      setGpLoading(true);
      await googlePhotosService.connect();
      setGpConnected(true);
      setGpLoading(false);
      // Automatically open picker after connect
      openGpPicker();
    } else {
      openGpPicker();
    }
  };

  const openGpPicker = async () => {
    setShowGpPicker(true);
    setGpLoading(true);
    const library = await googlePhotosService.getPhotosLibrary();
    setGpLibrary(library);
    setGpLoading(false);
    setSelectedGpIds(new Set());
  };

  const toggleGpSelection = (id: string) => {
    setSelectedGpIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const importSelectedPhotos = () => {
    const selectedItems = gpLibrary.filter(item => selectedGpIds.has(item.id));
    const newPhotos: PhotoAttachment[] = selectedItems.map(item => ({
      id: Date.now().toString() + Math.random().toString(),
      url: item.url,
      caption: ''
    }));
    
    onUpdate([...photos, ...newPhotos]);
    setShowGpPicker(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Photos
        </h3>
        <div className="flex gap-2">
          {/* Google Photos Button */}
          <button
            onClick={handleGooglePhotosClick}
            disabled={gpLoading}
            className={`text-xs flex items-center justify-center w-8 h-8 rounded-full transition-colors border ${gpConnected ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-600'}`}
            title="Add from Google Photos"
          >
            {gpLoading ? (
               <div className="animate-spin h-3 w-3 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5 5.5-4 5.5 4-2.5-5.5L18.5 8 13 9.5 12 4l-1 5.5L5.5 8l3.5 4z" />
              </svg>
            )}
          </button>

          {/* Local Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-xs flex items-center justify-center w-8 h-8 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-full transition-colors border border-gray-200"
            title="Upload from device"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
        />
      </div>

      {photos.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 rounded-xl p-8 text-center cursor-pointer transition-colors"
        >
          <p className="text-gray-400 text-xs">No photos connected.</p>
          <p className="text-indigo-400 text-[10px] mt-1 font-medium">Click to upload</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {photos.map(photo => (
            <div key={photo.id} className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
              <img src={photo.url} alt="Diary attachment" className="w-full h-full object-cover" />
              
              {/* Overlay Actions */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <button 
                  onClick={() => removePhoto(photo.id)}
                  className="bg-white/20 hover:bg-white/40 text-white p-2 rounded-full backdrop-blur-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
                <button 
                  onClick={() => handleAnalyzePhoto(photo)}
                  disabled={analyzingIds.has(photo.id)}
                  className="bg-white/20 hover:bg-white/40 text-white px-2 py-1 rounded-full text-[10px] backdrop-blur-sm flex items-center gap-1"
                >
                   {analyzingIds.has(photo.id) ? '...' : 'AI'}
                </button>
              </div>

              {/* Caption */}
              {photo.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur p-1.5 text-[10px] leading-tight text-gray-800 border-t border-gray-100 truncate">
                  {photo.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Google Photos Picker Modal */}
      {showGpPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
             <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
                     <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5 5.5-4 5.5 4-2.5-5.5L18.5 8 13 9.5 12 4l-1 5.5L5.5 8l3.5 4z" />
                     </svg>
                   </div>
                   <h3 className="font-serif font-medium text-gray-800">Select from Google Photos</h3>
                </div>
                <button 
                  onClick={() => setShowGpPicker(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
               {gpLoading ? (
                 <div className="flex justify-center items-center h-48">
                   <div className="animate-spin h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
                 </div>
               ) : (
                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                   {gpLibrary.map(item => {
                     const isSelected = selectedGpIds.has(item.id);
                     return (
                       <div 
                         key={item.id} 
                         onClick={() => toggleGpSelection(item.id)}
                         className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer group transition-all ${isSelected ? 'ring-2 ring-indigo-500 ring-offset-2' : ''}`}
                       >
                         <img src={item.url} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                         <div className={`absolute inset-0 bg-black/20 transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                           <div className="absolute top-2 right-2">
                             {isSelected ? (
                               <div className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-white">
                                 <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                               </div>
                             ) : (
                               <div className="w-5 h-5 border-2 border-white rounded-full bg-black/20"></div>
                             )}
                           </div>
                         </div>
                       </div>
                     );
                   })}
                 </div>
               )}
             </div>

             <div className="p-4 border-t border-gray-100 bg-white flex justify-end gap-3">
               <button 
                 onClick={() => setShowGpPicker(false)}
                 className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700"
               >
                 Cancel
               </button>
               <button 
                 onClick={importSelectedPhotos}
                 disabled={selectedGpIds.size === 0}
                 className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
               >
                 Add {selectedGpIds.size > 0 ? `(${selectedGpIds.size})` : ''}
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;