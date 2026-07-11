'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus, Clock, X } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  time?: string;
  color: string;
};

const SAMPLE_EVENTS: CalendarEvent[] = [
  { id: 'e1', title: 'Sprint Planning', date: '2026-07-10', time: '10:00 AM', color: 'bg-indigo-500' },
  { id: 'e2', title: 'Design Review', date: '2026-07-10', time: '2:00 PM', color: 'bg-emerald-500' },
  { id: 'e3', title: 'Team Standup', date: '2026-07-11', time: '9:30 AM', color: 'bg-amber-500' },
  { id: 'e4', title: 'Client Meeting', date: '2026-07-14', time: '11:00 AM', color: 'bg-rose-500' },
  { id: 'e5', title: 'OKR Check-in', date: '2026-07-15', time: '3:00 PM', color: 'bg-violet-500' },
  { id: 'e6', title: 'Code Review Session', date: '2026-07-15', time: '1:00 PM', color: 'bg-sky-500' },
];

export default function CalendarPage() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [events] = useState<CalendarEvent[]>(SAMPLE_EVENTS);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const monthName = new Date(currentYear, currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear((y) => y - 1); }
    else { setCurrentMonth((m) => m - 1); }
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear((y) => y + 1); }
    else { setCurrentMonth((m) => m + 1); }
  };

  const getEventsForDate = (dateStr: string) => events.filter((e) => e.date === dateStr);

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                <CalendarIcon size={16} className="text-green-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Calendar</h1>
                <p className="text-xs text-gray-400 mt-0.5">Schedule and events overview</p>
              </div>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg px-4 py-1.5 shadow-sm transition-colors"
            >
              <Plus size={14} />
              Add Event
            </button>
          </div>

          <div className="grid grid-cols-[1fr_320px] gap-5">
            {/* Calendar grid */}
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                  <ChevronLeft size={18} className="text-gray-500" />
                </button>
                <span className="text-sm font-semibold text-gray-900">{monthName}</span>
                <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                  <ChevronRight size={18} className="text-gray-500" />
                </button>
              </div>

              {/* Weekday headers */}
              <div className="grid grid-cols-7 border-b border-gray-100">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="text-center text-[10px] font-semibold uppercase tracking-wider text-gray-400 py-2.5">
                    {d}
                  </div>
                ))}
              </div>

              {/* Days */}
              <div className="grid grid-cols-7">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} className="min-h-[90px] border-b border-r border-gray-50 p-1.5" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayEvents = getEventsForDate(dateStr);
                  const isToday = dateStr === today.toISOString().split('T')[0];
                  const isSelected = dateStr === selectedDate;

                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`min-h-[90px] border-b border-r border-gray-50 p-1.5 text-left hover:bg-gray-50/50 transition-colors ${
                        isSelected ? 'bg-indigo-50/50 ring-1 ring-inset ring-indigo-200' : ''
                      }`}
                    >
                      <span className={`text-xs font-medium inline-flex items-center justify-center w-6 h-6 rounded-full ${
                        isToday ? 'bg-indigo-600 text-white' : 'text-gray-700'
                      }`}>
                        {day}
                      </span>
                      <div className="mt-1 space-y-0.5">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <div key={ev.id} className={`${ev.color} rounded px-1 py-0.5 text-[9px] text-white font-medium truncate`}>
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <p className="text-[9px] text-gray-400 font-medium pl-1">+{dayEvents.length - 3} more</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side panel */}
            <div className="space-y-4">
              {/* Quick create */}
              {showCreate && (
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold text-gray-900">New Event</h3>
                    <button onClick={() => setShowCreate(false)}>
                      <X size={14} className="text-gray-400 hover:text-gray-600" />
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    <input type="text" placeholder="Event title" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400" />
                    <input type="date" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400" />
                    <input type="time" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400" />
                    <button className="w-full text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg px-4 py-2 transition-colors">
                      Create Event
                    </button>
                  </div>
                </div>
              )}

              {/* Selected date events */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm">
                <div className="px-4 py-3 border-b border-gray-100">
                  <h3 className="text-xs font-semibold text-gray-900">
                    {selectedDate
                      ? new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
                      : 'Select a date'}
                  </h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {!selectedDate ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-400">
                      Click a date to see events
                    </div>
                  ) : selectedDateEvents.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-400">
                      No events for this date
                    </div>
                  ) : (
                    selectedDateEvents.map((ev) => (
                      <div key={ev.id} className="flex items-center gap-3 px-4 py-3">
                        <div className={`w-2 h-2 rounded-full ${ev.color.replace('bg-', 'bg-')}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-900 truncate">{ev.title}</p>
                          {ev.time && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Clock size={10} className="text-gray-400" />
                              <span className="text-[10px] text-gray-400">{ev.time}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Upcoming */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm">
                <div className="px-4 py-3 border-b border-gray-100">
                  <h3 className="text-xs font-semibold text-gray-900">Upcoming</h3>
                </div>
                <div className="divide-y divide-gray-50 max-h-[220px] overflow-y-auto">
                  {events.slice(0, 5).map((ev) => (
                    <div key={ev.id} className="flex items-center gap-3 px-4 py-2.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${ev.color.replace('bg-', 'bg-')}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-700 truncate">{ev.title}</p>
                        <p className="text-[10px] text-gray-400">
                          {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          {ev.time ? ` · ${ev.time}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
