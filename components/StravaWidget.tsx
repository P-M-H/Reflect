import React, { useState, useEffect } from 'react';
import { StravaActivity } from '../types';
import * as stravaService from '../services/stravaService';

interface StravaWidgetProps {
  dateStr: string;
}

const StravaWidget: React.FC<StravaWidgetProps> = ({ dateStr }) => {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<StravaActivity[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const isConn = stravaService.isConnected();
    setConnected(isConn);
    if (isConn) {
      loadActivities();
    }
  }, [dateStr]);

  const loadActivities = async () => {
    setLoading(true);
    const data = await stravaService.getActivitiesForDate(dateStr);
    setActivities(data);
    setLoading(false);
  };

  const handleConnect = async () => {
    setLoading(true);
    await stravaService.connect();
    setConnected(true);
    await loadActivities();
    setLoading(false);
  };

  const handleDisconnect = async () => {
    await stravaService.disconnect();
    setConnected(false);
    setActivities([]);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Run':
        return (
          <div className="bg-orange-100 text-orange-600 p-2 rounded-full shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
              <path d="M12 12v9" /><path d="m8 17 4 4 4-4" />
            </svg>
          </div>
        );
      case 'Ride':
        return (
          <div className="bg-orange-100 text-orange-600 p-2 rounded-full shrink-0">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/><path d="M8 17.5a9.5 9.5 0 0 0 10.93-9.93"/>
             </svg>
          </div>
        );
      default:
        return (
          <div className="bg-orange-100 text-orange-600 p-2 rounded-full shrink-0">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M10 9l5 3l-5 3z"/>
             </svg>
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
           {/* Strava Icon */}
           <svg role="img" viewBox="0 0 24 24" className="w-4 h-4 text-[#FC4C02]" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
           </svg>
          Activities
        </h3>
        {connected && (
          <button onClick={handleDisconnect} className="text-[10px] text-gray-300 hover:text-red-400 transition-colors">
            Disconnect
          </button>
        )}
      </div>

      {!connected ? (
        <div className="text-center py-4">
          <p className="text-gray-400 text-sm mb-4">Connect Strava to see your daily activities here.</p>
          <button
            onClick={handleConnect}
            disabled={loading}
            className="w-full bg-[#FC4C02] hover:bg-[#E34402] text-white py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2"
          >
             {loading ? 'Connecting...' : 'Connect with Strava'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
           {loading ? (
             <div className="animate-pulse flex space-x-4">
               <div className="rounded-full bg-gray-100 h-10 w-10"></div>
               <div className="flex-1 space-y-2 py-1">
                 <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                 <div className="h-4 bg-gray-100 rounded w-1/2"></div>
               </div>
             </div>
           ) : activities.length > 0 ? (
             activities.map(activity => {
               const isExpanded = expandedId === activity.id;
               return (
                 <div key={activity.id} className="bg-gray-50 rounded-2xl overflow-hidden border border-transparent hover:border-orange-100 transition-all">
                   <div 
                    onClick={() => toggleExpand(activity.id)}
                    className="flex items-start gap-4 p-3 cursor-pointer hover:bg-orange-50/50"
                   >
                     {getActivityIcon(activity.type)}
                     <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-800 text-sm truncate">{activity.title}</h4>
                          <svg className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <span>{stravaService.formatDistance(activity.distance)}</span>
                          <span>•</span>
                          <span>{stravaService.formatDuration(activity.moving_time)}</span>
                          {activity.calories > 0 && (
                            <>
                              <span>•</span>
                              <span>{activity.calories} kcal</span>
                            </>
                          )}
                        </div>
                     </div>
                   </div>

                   {/* Expandable Details */}
                   {isExpanded && (
                     <div className="px-3 pb-4 pt-1 border-t border-gray-100 bg-white/50">
                       <div className="grid grid-cols-3 gap-2 mt-2">
                          {activity.average_heartrate && (
                            <div className="bg-white p-2 rounded-xl border border-gray-100 flex flex-col items-center">
                              <div className="text-[10px] uppercase text-gray-400 font-bold mb-1">Avg HR</div>
                              <div className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                                <svg className="w-3 h-3 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
                                {activity.average_heartrate}
                              </div>
                            </div>
                          )}
                          {activity.max_heartrate && (
                            <div className="bg-white p-2 rounded-xl border border-gray-100 flex flex-col items-center">
                              <div className="text-[10px] uppercase text-gray-400 font-bold mb-1">Max HR</div>
                              <div className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                                <svg className="w-3 h-3 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                {activity.max_heartrate}
                              </div>
                            </div>
                          )}
                          {activity.total_elevation_gain !== undefined && (
                            <div className="bg-white p-2 rounded-xl border border-gray-100 flex flex-col items-center">
                              <div className="text-[10px] uppercase text-gray-400 font-bold mb-1">Elev</div>
                              <div className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                                <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                                {activity.total_elevation_gain}m
                              </div>
                            </div>
                          )}
                       </div>
                       
                       {activity.description && (
                         <div className="mt-3 bg-orange-50/50 p-2.5 rounded-xl text-xs text-gray-600 italic border border-orange-100">
                           "{activity.description}"
                         </div>
                       )}
                     </div>
                   )}
                 </div>
               );
             })
           ) : (
             <div className="text-center py-4 text-gray-400 text-xs italic">
               No activities found on this day.
             </div>
           )}
        </div>
      )}
    </div>
  );
};

export default StravaWidget;