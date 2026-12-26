'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon, List, Clock, MapPin } from 'lucide-react';

export default function ChurchCalendarClient({ events = [] }) {
  const [view, setView] = useState('list');
  const [showPast, setShowPast] = useState(false);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const upcoming = events.filter((e) => new Date(e.date) >= startOfToday);
  const past = events.filter((e) => new Date(e.date) < startOfToday).reverse();

  const groupEvents = (list) =>
    list.reduce((acc, ev) => {
      const d = new Date(ev.date);
      const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!acc[label]) acc[label] = [];
      acc[label].push(ev);
      return acc;
    }, {});

  const upcomingGrouped = groupEvents(upcoming);
  const pastGrouped = groupEvents(past);

  // Calendar Grid for current/next upcoming month
  const baseDate = upcoming[0] ? new Date(upcoming[0].date) : new Date();
  const calYear = baseDate.getFullYear();
  const calMonth = baseDate.getMonth();
  const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const monthTitle = baseDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const eventsByDay = {};
  events.forEach((ev) => {
    const d = new Date(ev.date);
    if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
      const day = d.getDate();
      if (!eventsByDay[day]) eventsByDay[day] = [];
      eventsByDay[day].push(ev);
    }
  });

  return (
    <div className="space-y-8">
      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
              view === 'list' ? 'bg-[#263746] text-white' : 'text-[#505B63] hover:text-[#263746]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            List View
          </button>
          <button
            type="button"
            onClick={() => setView('calendar')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
              view === 'calendar' ? 'bg-[#263746] text-white' : 'text-[#505B63] hover:text-[#263746]'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            Calendar View
          </button>
        </div>

        {past.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPast((p) => !p)}
            className="text-xs font-semibold text-[#263746] hover:text-[#C5A46D] underline"
          >
            {showPast ? 'Hide Past Events Archive' : `View Past Events Archive (${past.length})`}
          </button>
        )}
      </div>

      {view === 'calendar' ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#263746]">{monthTitle}</h2>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-[#505B63] pb-2 border-b border-gray-100">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[82px] rounded-lg bg-[#FAFAF8]/60" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayEvents = eventsByDay[day] || [];
              return (
                <div
                  key={day}
                  className={`min-h-[82px] rounded-lg border p-1.5 text-left space-y-1 ${
                    dayEvents.length > 0 ? 'border-[#C5A46D]/60 bg-[#FAFAF8]' : 'border-gray-100 bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold text-[#263746]">{day}</span>
                  {dayEvents.map((ev) => (
                    <div
                      key={ev._id}
                      className="text-[10px] leading-tight px-1.5 py-1 rounded bg-[#263746] text-white truncate"
                      title={`${ev.title}${ev.startTime ? ` (${ev.startTime})` : ''}`}
                    >
                      {ev.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Upcoming Events */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-[#263746]">Upcoming Parish Events</h2>
            {Object.keys(upcomingGrouped).length === 0 ? (
              <p className="text-sm text-[#505B63]">No upcoming events scheduled right now.</p>
            ) : (
              Object.entries(upcomingGrouped).map(([monthLabel, list]) => (
                <div key={monthLabel} className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C5A46D] border-b border-[#C5A46D]/30 pb-2">
                    {monthLabel}
                  </h3>
                  <div className="space-y-3">
                    {list.map((ev) => (
                      <EventRow key={ev._id} ev={ev} highlighted />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Past Events Archive */}
          {showPast && past.length > 0 && (
            <div className="space-y-6 pt-6 border-t border-gray-200">
              <h2 className="text-xl font-semibold text-[#505B63]">Past Events Archive</h2>
              {Object.entries(pastGrouped).map(([monthLabel, list]) => (
                <div key={`past-${monthLabel}`} className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-200 pb-2">
                    {monthLabel}
                  </h3>
                  <div className="space-y-3 opacity-85">
                    {list.map((ev) => (
                      <EventRow key={ev._id} ev={ev} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EventRow({ ev, highlighted = false }) {
  const d = new Date(ev.date);
  return (
    <div
      className={`bg-white p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-4 ${
        highlighted ? 'border-[#C5A46D]/50 shadow-sm' : 'border-gray-200/80'
      }`}
    >
      <div className="w-16 h-16 rounded-lg bg-[#263746] text-white flex flex-col items-center justify-center shrink-0">
        <span className="text-[11px] uppercase tracking-wider text-[#C5A46D]">
          {d.toLocaleDateString('en-US', { month: 'short' })}
        </span>
        <span className="text-xl font-bold leading-none mt-0.5">{d.getDate()}</span>
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-base font-semibold text-[#263746]">{ev.title}</h4>
          <span className="px-2 py-0.5 rounded bg-[#F1F2F0] text-[11px] font-medium uppercase text-[#505B63]">
            {ev.category}
          </span>
        </div>
        {ev.description && <p className="text-sm text-[#505B63]">{ev.description}</p>}
        <div className="flex flex-wrap gap-4 text-xs text-[#505B63] pt-1">
          {(ev.startTime || ev.endTime) && (
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#C5A46D]" />
              {ev.startTime}
              {ev.endTime ? ` – ${ev.endTime}` : ''}
            </span>
          )}
          {ev.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" /> {ev.location}
            </span>
          )}
          <span className="flex items-center gap-1">
            <CalendarIcon className="w-3.5 h-3.5 text-[#C5A46D]" />
            {d.toLocaleDateString('en-US', { weekday: 'long' })}
          </span>
        </div>
      </div>
    </div>
  );
}
