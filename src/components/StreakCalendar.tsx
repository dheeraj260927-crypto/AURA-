import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Habit } from '../types';
import { Check, X, Flame, Calendar, Sparkles, Filter, ChevronRight, Award, Circle } from 'lucide-react';

interface StreakCalendarProps {
  habits: Habit[];
  onToggleHabit?: (id: string) => void;
}

export default function StreakCalendar({ habits, onToggleHabit }: StreakCalendarProps) {
  const [filterStreakOnly, setFilterStreakOnly] = useState(false);

  // Generate date array for the last 7 days (index 0 = 6 days ago ... index 6 = today)
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      const monthName = d.toLocaleDateString('en-US', { month: 'short' });
      days.push({
        dateStr,
        dayName,
        dayNum,
        monthName,
        isToday: i === 0,
        daysAgo: i
      });
    }
    return days;
  };

  const last7Days = getLast7Days();

  // Filter habits if "Active Streaks Only" toggle is enabled
  const displayedHabits = filterStreakOnly 
    ? habits.filter(h => h.streak > 0 || h.completedToday)
    : habits;

  // Calculate overall 7-day stats
  let totalCompletionsInWindow = 0;
  const totalPossibleCompletions = habits.length * 7;

  habits.forEach(habit => {
    last7Days.forEach(day => {
      const isCompleted = day.isToday 
        ? (habit.completedToday || habit.history?.[day.dateStr] === true)
        : habit.history?.[day.dateStr] === true;
      
      if (isCompleted) {
        totalCompletionsInWindow++;
      }
    });
  });

  const weeklyCompletionPercentage = totalPossibleCompletions > 0 
    ? Math.round((totalCompletionsInWindow / totalPossibleCompletions) * 100)
    : 0;

  // Get highest active streak across all habits
  const highestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;

  // Helper to get daily completion aggregate for a specific day
  const getDayAggregate = (dateStr: string, isToday: boolean) => {
    if (habits.length === 0) return { count: 0, total: 0, ratio: 0 };
    let count = 0;
    habits.forEach(h => {
      const done = isToday 
        ? (h.completedToday || h.history?.[dateStr] === true)
        : h.history?.[dateStr] === true;
      if (done) count++;
    });
    return {
      count,
      total: habits.length,
      ratio: count / habits.length
    };
  };

  return (
    <div id="streak-calendar-viewport" className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-6 shadow-xl space-y-6 relative overflow-hidden">
      
      {/* Background ambient light */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>Consistency Telemetry</span>
          </div>
          <h2 className="font-display text-xl font-bold text-white tracking-tight flex items-center gap-2">
            7-Day Habit Streak Calendar
          </h2>
          <p className="text-xs text-[#9CA3AF]">
            Track daily momentum across your habits. Green indicates completed routines; red indicates missed days.
          </p>
        </div>

        {/* Top Summary Stats */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <div className="bg-[#0F0F12] border border-white/5 rounded-2xl px-3.5 py-2 flex items-center space-x-2.5">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] uppercase font-mono font-bold text-[#9CA3AF]">7-Day Rate</p>
              <p className="text-sm font-extrabold text-white font-mono">{weeklyCompletionPercentage}%</p>
            </div>
          </div>

          <div className="bg-[#0F0F12] border border-white/5 rounded-2xl px-3.5 py-2 flex items-center space-x-2.5">
            <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] uppercase font-mono font-bold text-[#9CA3AF]">Peak Streak</p>
              <p className="text-sm font-extrabold text-amber-300 font-mono">{highestStreak} days</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFilterStreakOnly(!filterStreakOnly)}
            className={`cursor-pointer px-3.5 py-2 rounded-2xl border text-xs font-semibold flex items-center gap-1.5 transition-all select-none ${
              filterStreakOnly 
                ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300 shadow-md' 
                : 'bg-[#0F0F12] border-white/5 text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{filterStreakOnly ? 'Active Streaks' : 'All Habits'}</span>
          </button>
        </div>
      </div>

      {/* Legend & Day-by-Day Aggregate Bar */}
      <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-4 space-y-3 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-b border-white/5 pb-3">
          <span className="font-mono text-[10px] uppercase font-bold text-[#9CA3AF]">Visual Status Legend:</span>
          <div className="flex items-center gap-4 text-[11px] flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/60 inline-block" />
              Completed Day
            </span>
            <span className="inline-flex items-center gap-1.5 text-red-400/80 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/15 border border-red-500/40 inline-block" />
              Missed Day
            </span>
            <span className="inline-flex items-center gap-1.5 text-indigo-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500/30 border border-indigo-400 inline-block animate-pulse" />
              Today (Interactive)
            </span>
          </div>
        </div>

        {/* Aggregate Completion Ratio Cards per Day */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {last7Days.map((day) => {
            const agg = getDayAggregate(day.dateStr, day.isToday);
            const isFullCompletion = agg.total > 0 && agg.count === agg.total;

            return (
              <div 
                key={day.dateStr}
                className={`flex flex-col items-center justify-between p-2 rounded-xl border text-center transition-all ${
                  day.isToday 
                    ? 'bg-indigo-500/10 border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
                    : isFullCompletion
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : 'bg-[#141419] border-white/5'
                }`}
              >
                <div className="space-y-0.5">
                  <span className={`text-[9px] uppercase font-mono font-bold block ${day.isToday ? 'text-indigo-400' : 'text-[#9CA3AF]'}`}>
                    {day.isToday ? 'Today' : day.dayName}
                  </span>
                  <span className="text-xs font-bold text-white block">
                    {day.monthName} {day.dayNum}
                  </span>
                </div>

                <div className="mt-2 w-full space-y-1">
                  <span className={`text-[9px] font-mono font-extrabold block ${
                    agg.count > 0 ? 'text-emerald-400' : 'text-[#9CA3AF]/60'
                  }`}>
                    {agg.count}/{agg.total}
                  </span>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        isFullCompletion ? 'bg-emerald-400' : agg.count > 0 ? 'bg-indigo-400' : 'bg-transparent'
                      }`}
                      style={{ width: `${agg.ratio * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Habits Streak Table / Matrix */}
      <div className="space-y-3 relative z-10">
        {displayedHabits.length === 0 ? (
          <div className="border border-dashed border-white/10 rounded-2xl p-8 text-center text-[#9CA3AF] bg-[#0F0F12]">
            <p className="text-xs">No active habits match the selected calendar filter.</p>
          </div>
        ) : (
          displayedHabits.map((habit) => (
            <div 
              key={habit.id}
              className="bg-[#0F0F12] border border-white/5 hover:border-white/10 rounded-2xl p-4 transition-all duration-200 space-y-3"
            >
              {/* Habit Name & Current Streak Badge */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                  <h3 className="font-semibold text-xs text-white truncate">
                    {habit.name}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {habit.streak > 0 ? (
                    <span className="inline-flex items-center text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full font-bold font-mono">
                      <Flame className="w-3 h-3 mr-1 fill-current animate-pulse text-amber-400" />
                      {habit.streak} day streak
                    </span>
                  ) : (
                    <span className="text-[9px] text-[#9CA3AF] font-mono uppercase bg-white/5 px-2 py-0.5 rounded">
                      No streak
                    </span>
                  )}
                </div>
              </div>

              {/* 7-Day Visual Indicator Grid */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pt-1">
                {last7Days.map((day) => {
                  const isDone = day.isToday
                    ? (habit.completedToday || habit.history?.[day.dateStr] === true)
                    : habit.history?.[day.dateStr] === true;

                  // If it's a past day and not completed, it's missed
                  const isMissed = !day.isToday && !isDone;

                  return (
                    <div key={day.dateStr} className="relative group">
                      {day.isToday ? (
                        /* Interactive Today Button */
                        <button
                          type="button"
                          onClick={() => onToggleHabit?.(habit.id)}
                          className={`w-full cursor-pointer py-2.5 px-1 rounded-xl border flex flex-col items-center justify-center transition-all duration-150 select-none ${
                            isDone 
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)] hover:bg-emerald-500/30' 
                              : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/20 hover:border-indigo-400'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" />
                              <span className="text-[8px] font-bold font-mono tracking-tight mt-0.5">DONE</span>
                            </>
                          ) : (
                            <>
                              <Circle className="w-3.5 h-3.5 text-indigo-400" />
                              <span className="text-[8px] font-bold font-mono tracking-tight mt-0.5">TAP</span>
                            </>
                          )}
                        </button>
                      ) : (
                        /* Past Days Static Status Indicator */
                        <div
                          className={`w-full py-2.5 px-1 rounded-xl border flex flex-col items-center justify-center transition-all ${
                            isDone
                              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400 shadow-sm'
                              : 'bg-red-500/10 border-red-500/20 text-red-400/60'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span className="text-[8px] font-bold font-mono tracking-tight mt-0.5">DONE</span>
                            </>
                          ) : (
                            <>
                              <X className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span className="text-[8px] font-bold font-mono tracking-tight mt-0.5">MISSED</span>
                            </>
                          )}
                        </div>
                      )}

                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                        <div className="bg-[#1C1C24] border border-white/10 text-white text-[10px] font-mono px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                          <p className="font-bold text-[#F3F4F6]">
                            {day.monthName} {day.dayNum} ({day.isToday ? 'Today' : day.dayName})
                          </p>
                          <p className={isDone ? 'text-emerald-400 font-semibold' : day.isToday ? 'text-indigo-300' : 'text-red-400 font-semibold'}>
                            {isDone ? '✓ Completed' : day.isToday ? '⚡ Pending for Today' : '✕ Missed'}
                          </p>
                        </div>
                        <div className="w-2 h-2 bg-[#1C1C24] border-r border-b border-white/10 rotate-45 -mt-1" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
