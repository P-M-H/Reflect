import React, { useState, useEffect } from 'react';
import CalendarView from './components/CalendarView';
import Editor from './components/Editor';
import Login from './components/Login';
import { DiaryEntry, ViewMode, User } from './types';
import * as storage from './services/storage';
import * as authService from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CALENDAR);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [entries, setEntries] = useState<Record<string, DiaryEntry>>({});
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [stats, setStats] = useState({ totalEntries: 0, missedDaysThisMonth: 0 });

  useEffect(() => {
    // Check auth
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }

    // Load data
    const loadedEntries = storage.getEntries();
    setEntries(loadedEntries);
    setStats(storage.getStats());
  }, [viewMode]); // Reload stats when switching views

  const handleLoginSuccess = (user: User) => {
    setUser(user);
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setViewMode(ViewMode.CALENDAR);
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setViewMode(ViewMode.EDITOR);
  };

  const handleSaveEntry = (entry: DiaryEntry) => {
    storage.saveEntry(entry);
    setEntries(prev => ({
      ...prev,
      [entry.date]: entry
    }));
  };

  const handleChangeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen font-sans text-ink bg-[#f3f4f6]">
      {/* Navigation Bar */}
      <nav className="fixed w-full z-20 top-0 left-0 bg-white/80 backdrop-blur-md border-b border-gray-200 h-16 flex items-center justify-between px-6 transition-all">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setViewMode(ViewMode.CALENDAR)}>
           <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-serif font-bold text-lg shadow-md group-hover:rotate-6 transition-transform">
             R
           </div>
           <span className="font-serif font-bold text-xl tracking-tight text-gray-800">Reflect</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end border-r border-gray-100 pr-6">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Missed Days</span>
            <span className={`text-sm font-bold ${stats.missedDaysThisMonth > 0 ? 'text-red-500' : 'text-green-500'}`}>
              {stats.missedDaysThisMonth} this month
            </span>
          </div>

          <div className="flex items-center gap-3">
             <div className="hidden md:block text-right">
               <div className="text-sm font-semibold text-gray-700">{user.name}</div>
               <button 
                onClick={handleLogout}
                className="text-[10px] uppercase font-bold text-gray-400 hover:text-red-500 transition-colors"
               >
                 Sign Out
               </button>
             </div>
             <img 
              src={user.avatarUrl} 
              alt={user.name} 
              className="w-9 h-9 rounded-full border-2 border-white shadow-sm" 
             />
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-24 px-4 pb-12 max-w-7xl mx-auto">
        {viewMode === ViewMode.CALENDAR && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-10">
              <h1 className="text-3xl md:text-4xl font-serif font-medium text-gray-800 mb-3">
                Welcome back, {user.name.split(' ')[0]}.
              </h1>
              <p className="text-gray-500 max-w-md mx-auto">
                Capture the essence of your days. Review the past, document the present, and connect your memories.
              </p>
            </div>
            
            <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
              <CalendarView 
                entries={entries} 
                currentDate={currentDate} 
                onSelectDate={handleSelectDate}
                onChangeMonth={handleChangeMonth}
              />
              
              <div className="w-full md:w-64 flex flex-col gap-4">
                 <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Stats</h3>
                    <div className="space-y-4">
                       <div>
                         <div className="text-3xl font-serif text-gray-800">{stats.totalEntries}</div>
                         <div className="text-xs text-gray-500">Total Entries</div>
                       </div>
                       <div className="w-full h-px bg-gray-100"></div>
                       <div>
                         <div className="text-3xl font-serif text-gray-800">{stats.missedDaysThisMonth}</div>
                         <div className="text-xs text-red-400">Neglected days (Month)</div>
                       </div>
                    </div>
                 </div>

                 <div className="bg-indigo-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                    <h3 className="relative z-10 text-lg font-serif mb-2">Write Today</h3>
                    <p className="relative z-10 text-indigo-200 text-sm mb-4">Don't break the chain. 5 minutes is all it takes.</p>
                    <button 
                      onClick={() => handleSelectDate(new Date().toISOString().split('T')[0])}
                      className="relative z-10 w-full bg-white text-indigo-900 py-2 rounded-xl font-medium text-sm hover:bg-indigo-50 transition-colors"
                    >
                      Start Entry
                    </button>
                 </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === ViewMode.EDITOR && selectedDateStr && (
          <div className="animate-fade-in h-full">
             <Editor 
               dateStr={selectedDateStr}
               initialEntry={entries[selectedDateStr] || null}
               onSave={handleSaveEntry}
               onBack={() => setViewMode(ViewMode.CALENDAR)}
             />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;