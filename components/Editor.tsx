import React, { useState, useEffect } from 'react';
import { DiaryEntry } from '../types';
import PhotoGallery from './PhotoGallery';
import StravaWidget from './StravaWidget';
import { analyzeMoodAndReflect } from '../services/geminiService';

interface EditorProps {
  dateStr: string;
  initialEntry: DiaryEntry | null;
  onSave: (entry: DiaryEntry) => void;
  onBack: () => void;
}

const Editor: React.FC<EditorProps> = ({ dateStr, initialEntry, onSave, onBack }) => {
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [reflection, setReflection] = useState<{ mood: string, reflection: string } | null>(null);
  const [isReflecting, setIsReflecting] = useState(false);

  useEffect(() => {
    if (initialEntry) {
      setContent(initialEntry.content);
      setPhotos(initialEntry.photos);
      if (initialEntry.mood && initialEntry.aiReflection) {
        setReflection({ mood: initialEntry.mood, reflection: initialEntry.aiReflection });
      } else {
        setReflection(null);
      }
    } else {
      setContent('');
      setPhotos([]);
      setReflection(null);
    }
  }, [dateStr, initialEntry]);

  const handleSave = () => {
    setIsSaving(true);
    const entry: DiaryEntry = {
      date: dateStr,
      content,
      photos,
      lastModified: Date.now(),
      mood: reflection?.mood,
      aiReflection: reflection?.reflection
    };
    onSave(entry);
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleReflect = async () => {
    if (!content.trim()) return;
    setIsReflecting(true);
    
    // Save first to ensure state is consistent
    const currentEntry: DiaryEntry = {
      date: dateStr,
      content,
      photos,
      lastModified: Date.now()
    };
    
    const result = await analyzeMoodAndReflect(currentEntry);
    setReflection(result);
    
    // Update the entry with the new reflection
    onSave({
      ...currentEntry,
      mood: result.mood,
      aiReflection: result.reflection
    });
    
    setIsReflecting(false);
  };

  // Format date for display (e.g., "Monday, Oct 24")
  const displayDate = new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="w-full">
      {/* Top Bar */}
      <div className="sticky top-0 bg-[#f3f4f6]/95 backdrop-blur z-20 py-4 mb-4 flex items-center justify-between">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-800 flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full hover:bg-white transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7 7-7" /></svg>
          Back to Calendar
        </button>
        <span className="text-xs font-semibold tracking-widest uppercase text-gray-400">
          {isSaving ? 'Saving...' : 'Draft'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Writing Area */}
        <div className="lg:col-span-8 bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 md:p-10 flex flex-col min-h-[75vh]">
          <h1 className="text-3xl font-serif text-gray-800 mb-6 pl-2">
            {displayDate}
          </h1>

          <div className="flex-grow flex flex-col">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onBlur={handleSave}
              placeholder="How was your day? Start typing..."
              className="flex-grow w-full p-8 bg-[#f8f9fa] rounded-[1.5rem] resize-none focus:outline-none focus:ring-2 focus:ring-indigo-100/50 transition-all font-serif text-lg leading-8 text-ink placeholder:text-gray-300"
            />
          </div>
        </div>

        {/* Sidebar Tools */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Strava Widget */}
          <StravaWidget dateStr={dateStr} />

          {/* Photos Card */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 md:p-8">
             <PhotoGallery photos={photos} onUpdate={(p) => { setPhotos(p); handleSave(); }} />
          </div>

          {/* AI Reflection Card */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 md:p-8">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              AI Reflection
            </h3>
            
            {!reflection ? (
               <div className="text-center py-6">
                 <p className="text-gray-400 text-sm mb-4">
                   Once you've written your entry, ask for a reflection to gain new perspectives.
                 </p>
                 <button
                  onClick={handleReflect}
                  disabled={isReflecting || content.length < 20}
                  className="w-full group flex justify-center items-center gap-2 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 text-indigo-700 px-4 py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                 >
                   {isReflecting ? (
                     <>
                       <svg className="animate-spin h-4 w-4 text-indigo-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                       </svg>
                       <span>Thinking...</span>
                     </>
                   ) : (
                     <span>Generate Insight</span>
                   )}
                 </button>
               </div>
             ) : (
               <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100">
                 <div className="flex items-center justify-between mb-3">
                   <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Mood Analysis</span>
                   <span className="bg-white text-indigo-800 text-[10px] uppercase font-bold px-2 py-1 rounded-md shadow-sm border border-indigo-100">
                     {reflection.mood}
                   </span>
                 </div>
                 <p className="text-indigo-900 italic font-serif leading-relaxed text-sm">
                   "{reflection.reflection}"
                 </p>
                 <button 
                    onClick={() => setReflection(null)}
                    className="mt-4 text-xs text-indigo-400 hover:text-indigo-600 underline decoration-indigo-200"
                 >
                    Reset
                 </button>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;