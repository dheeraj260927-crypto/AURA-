import React, { useState } from 'react';
import { Habit } from '../types';
import { Flame, CheckCircle, Circle, Plus, Trash2, Trophy, Clock } from 'lucide-react';
import StreakCalendar from './StreakCalendar';

interface HabitTrackerProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (name: string) => void;
  onDeleteHabit: (id: string) => void;
}

export default function HabitTracker({
  habits,
  onToggleHabit,
  onAddHabit,
  onDeleteHabit
}: HabitTrackerProps) {
  const [newHabitName, setNewHabitName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    onAddHabit(newHabitName.trim());
    setNewHabitName('');
  };

  const getCompletionRate = () => {
    if (habits.length === 0) return 0;
    const completed = habits.filter(h => h.completedToday).length;
    return Math.round((completed / habits.length) * 100);
  };

  return (
    <div id="habit-tracker-viewport" className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[#F3F4F6]">
      
      {/* Dynamic Summary Cards */}
      <div className="md:col-span-1 space-y-4">
        
        {/* Completion Progress card */}
        <div className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">Today's Consistency</span>
          
          <div className="flex items-baseline space-x-2">
            <span className="font-display text-4xl font-extrabold text-white">{getCompletionRate()}%</span>
            <span className="text-[#9CA3AF] text-xs font-mono">Completeness Rate</span>
          </div>

          <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#34D399] h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${getCompletionRate()}%` }}
            />
          </div>

          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            Completing habits increases your dynamic level streaks and contributes positively to your cumulative Consistency score.
          </p>

          <div className="pt-4 border-t border-white/5 flex justify-between items-center text-xs">
            <span className="text-[#9CA3AF]">Total Tracked habits</span>
            <span className="font-semibold text-white">{habits.length}</span>
          </div>
        </div>

        {/* Quick Add Habit Form */}
        <div className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">Add Custom Routine</span>
          
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <input
                id="habit-name-input"
                type="text"
                required
                placeholder="e.g. Meditate for 10 mins"
                className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-white placeholder-slate-500 text-xs bg-[#0F0F12] focus:outline-none focus:ring-2 focus:ring-[#818CF8]/20 focus:border-[#818CF8] transition-all"
                value={newHabitName}
                onChange={e => setNewHabitName(e.target.value)}
              />
            </div>
            <button
              id="add-custom-habit-btn"
              type="submit"
              className="w-full cursor-pointer inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#818CF8] hover:bg-[#818CF8]/90 text-xs text-white font-semibold tracking-wide transition-all duration-150"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Commit to Habit
            </button>
          </form>
        </div>

      </div>

      {/* Main habits display list */}
      <div className="md:col-span-2 bg-[#1A1A1E] border border-white/5 rounded-3xl p-6 shadow-xl space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Your Structured Habits</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">Maintain consecutive completion chains across your custom student goals.</p>
        </div>

        {habits.length === 0 ? (
          <div className="border border-dashed border-white/10 rounded-3xl p-12 text-center text-[#9CA3AF] bg-white/5">
            <p className="text-sm">There are no metrics loaded in your Habit Tracker.</p>
            <p className="text-xs mt-1">Submit a custom routine or refresh default lists using the forms.</p>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {habits.map((habit) => (
              <div 
                key={habit.id}
                className={`group flex items-center justify-between p-4 border rounded-2xl transition-all duration-150 ${
                  habit.completedToday 
                    ? 'bg-[#34D399]/10 border-[#34D399]/30' 
                    : 'bg-[#0F0F12] border-white/5 hover:border-white/10 shadow-sm'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <button
                    id={`toggle-habit-${habit.id}`}
                    onClick={() => onToggleHabit(habit.id)}
                    className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#34D399]/20 rounded-full"
                  >
                    {habit.completedToday ? (
                      <CheckCircle className="w-6 h-6 text-[#34D399] fill-current" />
                    ) : (
                      <Circle className="w-6 h-6 text-white/20 group-hover:text-[#9CA3AF]" />
                    )}
                  </button>

                  <div>
                    <h3 className={`font-semibold text-sm ${habit.completedToday ? 'text-[#34D399] line-through' : 'text-[#F3F4F6]'}`}>
                      {habit.name}
                    </h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`inline-flex items-center text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                        habit.completedToday ? 'bg-[#34D399]/20 text-[#34D399]' : 'bg-white/5 text-[#9CA3AF]'
                      }`}>
                        {habit.completedToday ? 'Finished' : 'Daily limit'}
                      </span>
                      
                      {habit.streak > 0 && (
                        <span className="inline-flex items-center text-xs text-amber-300 bg-amber-500/10 border border-amber-500/15 px-2 py-0.5 rounded-full font-bold">
                          <Flame className="w-3 h-3 mr-0.5 fill-current animate-pulse" />
                          {habit.streak} day streak
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    id={`delete-habit-${habit.id}`}
                    onClick={() => onDeleteHabit(habit.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 border border-transparent hover:border-white/5 text-[#9CA3AF] hover:text-red-500 rounded-lg transition-all duration-150 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-Day Streak Calendar View */}
      <div className="md:col-span-3">
        <StreakCalendar habits={habits} onToggleHabit={onToggleHabit} />
      </div>

    </div>
  );
}
