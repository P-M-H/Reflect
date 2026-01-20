import React from 'react';
import { DiaryEntry } from '../types';

interface CalendarViewProps {
  entries: Record<string, DiaryEntry>;
  currentDate: Date;
  onSelectDate: (dateStr: string) => void;
  onChangeMonth: (offset: number) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ entries, currentDate, onSelectDate, onChangeMonth }) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday

  const days = [];
  // Padding for previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  // Days of current month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const getDayStatus = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entry = entries[dateStr];
    
    // Check if future
    const checkDate = new Date(year, month, day);
    const isFuture = checkDate > today;
    const isToday = checkDate.toDateString() === today.toDateString();

    return {
      dateStr,
      hasEntry: !!entry && entry.content.length > 0,
      isFuture,
      isToday
    };
  };

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => onChangeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-serif font-semibold text-gray-800">{monthNames[month]} {year}</h2>
        <button onClick={() => onChangeMonth(1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-y-6 gap-x-2 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
          <div key={d} className="text-xs font-semibold text-gray-400 uppercase">{d}</div>
        ))}
        
        {days.map((day, idx) => {
          if (!day) return <div key={`pad-${idx}`} />;
          
          const status = getDayStatus(day);
          
          // Styling logic
          let baseClasses = "w-10 h-10 mx-auto flex items-center justify-center rounded-full text-sm font-medium transition-all duration-200 cursor-pointer relative";
          let stateClasses = "hover:bg-gray-50 text-gray-700";

          if (status.isFuture) {
            stateClasses = "text-gray-300 cursor-default";
          } else if (status.hasEntry) {
            stateClasses = "bg-green-50 text-green-700 font-bold hover:bg-green-100 ring-2 ring-green-100";
          } else if (status.isToday) {
             stateClasses = "bg-gray-900 text-white shadow-lg hover:bg-gray-700";
          } else {
             // Missed/Neglected day in the past
             stateClasses = "text-gray-600 bg-red-50 hover:bg-red-100 ring-1 ring-red-100";
          }

          return (
            <div 
              key={day} 
              onClick={() => !status.isFuture && onSelectDate(status.dateStr)}
              className={`${baseClasses} ${stateClasses}`}
            >
              {day}
              {/* Indicator Dot for neglected days */}
              {!status.isFuture && !status.hasEntry && !status.isToday && (
                <div className="absolute -bottom-1 w-1 h-1 bg-red-400 rounded-full"></div>
              )}
               {/* Indicator Dot for filled days */}
               {!status.isFuture && status.hasEntry && (
                <div className="absolute -bottom-1 w-1 h-1 bg-green-500 rounded-full"></div>
              )}
            </div>
          );
        })}
      </div>
      
      <div className="mt-8 flex justify-center gap-6 text-xs text-gray-400">
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-green-500"></div>
           <span>Filled</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-red-400"></div>
           <span>Neglected</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;