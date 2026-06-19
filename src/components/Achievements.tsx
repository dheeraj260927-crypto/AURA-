import React from 'react';
import { motion } from 'motion/react';
import { StudentProfile, Challenge, Habit, ChatMessage, WeeklyReport } from '../types';
import { 
  Award, 
  Flame, 
  MessageCircle, 
  CheckCircle2, 
  FileText, 
  Target, 
  Sparkles, 
  Lock,
  Check
} from 'lucide-react';

interface AchievementsProps {
  profile: StudentProfile;
  challenges: Challenge[];
  habits: Habit[];
  chatMessages: ChatMessage[];
  report: WeeklyReport | null;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: 'habits' | 'chat' | 'challenges' | 'general';
  unlocked: boolean;
  progress: {
    current: number;
    required: number;
    label: string;
  };
  icon: React.ComponentType<any>;
  colorClass: string;
  bgHex: string;
}

export default function Achievements({
  profile,
  challenges,
  habits,
  chatMessages,
  report
}: AchievementsProps) {

  // 1. Calculate badge conditions
  const maxHabitStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
  const chatCount = chatMessages.length;
  const completedChallengesCount = challenges.filter(c => c.completed).length;
  const hasReport = report !== null;
  const goalLength = profile.careerGoal ? profile.careerGoal.trim().length : 0;
  const habitsCount = habits.length;
  const interestsCount = profile.interests ? profile.interests.length : 0;

  const badges: Badge[] = [
    {
      id: 'consistency-guru',
      title: 'Consistency Guru',
      description: 'Achieve a 5-day streak on any of your active student habits.',
      category: 'habits',
      unlocked: maxHabitStreak >= 5,
      progress: {
        current: maxHabitStreak,
        required: 5,
        label: 'Streaks'
      },
      icon: Flame,
      colorClass: 'text-amber-400',
      bgHex: 'bg-amber-500/10 border-amber-500/20'
    },
    {
      id: 'mentor-master',
      title: 'Mentor Master',
      description: 'Dialogue deeply with your AI Mentor to build career strategy.',
      category: 'chat',
      unlocked: chatCount >= 4,
      progress: {
        current: chatCount,
        required: 4,
        label: 'Messages'
      },
      icon: MessageCircle,
      colorClass: 'text-[#818CF8]',
      bgHex: 'bg-[#818CF8]/10 border-[#818CF8]/20'
    },
    {
      id: 'initiator',
      title: 'Initiator',
      description: 'Complete one of your personalized student micro challenges.',
      category: 'challenges',
      unlocked: completedChallengesCount >= 1,
      progress: {
        current: completedChallengesCount,
        required: 1,
        label: 'Completed'
      },
      icon: CheckCircle2,
      colorClass: 'text-[#34D399]',
      bgHex: 'bg-[#34D399]/10 border-[#34D399]/20'
    },
    {
      id: 'self-reflection',
      title: 'Self-Reflection Pioneer',
      description: 'Compile an AI weekly report for your tracking period.',
      category: 'general',
      unlocked: hasReport,
      progress: {
        current: hasReport ? 1 : 0,
        required: 1,
        label: 'Created'
      },
      icon: FileText,
      colorClass: 'text-purple-400',
      bgHex: 'bg-purple-500/10 border-purple-500/20'
    },
    {
      id: 'purpose-seeker',
      title: 'Purpose Seeker',
      description: 'Articulate a clear primary career or life goal in your coaching profile.',
      category: 'general',
      unlocked: goalLength >= 8,
      progress: {
        current: goalLength,
        required: 8,
        label: 'Chars'
      },
      icon: Target,
      colorClass: 'text-rose-400',
      bgHex: 'bg-rose-500/10 border-rose-500/20'
    },
    {
      id: 'habitual-committer',
      title: 'Habitual Committer',
      description: 'Commit to and track at least 4 active growth habits.',
      category: 'habits',
      unlocked: habitsCount >= 4,
      progress: {
        current: habitsCount,
        required: 4,
        label: 'Habits'
      },
      icon: Sparkles,
      colorClass: 'text-cyan-400',
      bgHex: 'bg-cyan-500/10 border-cyan-500/20'
    },
    {
      id: 'omni-explorer',
      title: 'Omni Explorer',
      description: 'Select and pursue 4 or more focus areas in your student workspace.',
      category: 'general',
      unlocked: interestsCount >= 4,
      progress: {
        current: interestsCount,
        required: 4,
        label: 'Focus'
      },
      icon: Award,
      colorClass: 'text-yellow-400',
      bgHex: 'bg-yellow-500/10 border-yellow-500/20'
    }
  ];

  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <div id="achievements-section" className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-6 shadow-xl space-y-6">
      
      {/* Header section with summary stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#818CF8]" />
            Growth Achievements & Milestones
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Complete daily habits, dialogue with your AI mentor, and hit milestone targets to unlock badges.
          </p>
        </div>
        
        <div className="flex items-center space-x-3 bg-white/5 border border-white/5 px-4 py-2 rounded-2xl select-none font-mono text-xs">
          <span className="text-[#9CA3AF]">Unlocked</span>
          <span className="font-bold text-white text-sm shrink-0">
            {unlockedCount} <span className="text-white/40 text-xs">/ {badges.length}</span>
          </span>
          <div className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse shrink-0" />
        </div>
      </div>

      {/* Grid containing the badges with hover and tap scale animations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {badges.map((badge, idx) => {
          const Icon = badge.icon;
          const unlockPercent = Math.min(100, Math.round((badge.progress.current / badge.progress.required) * 100));
          
          return (
            <motion.div 
              key={badge.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                y: 0,
                scale: badge.unlocked ? [1, 1.018, 1] : 1,
              }}
              transition={{ 
                opacity: { duration: 0.4, delay: idx * 0.05, ease: "easeOut" },
                y: { duration: 0.4, delay: idx * 0.05, ease: "easeOut" },
                scale: badge.unlocked ? {
                  repeat: Infinity,
                  repeatType: "reverse",
                  duration: 2.2 + idx * 0.25,
                  ease: "easeInOut"
                } : { duration: 0.3 }
              }}
              whileHover={{ 
                y: -6, 
                scale: 1.03,
                boxShadow: badge.unlocked 
                  ? "0 10px 25px -5px rgba(251, 191, 36, 0.2), 0 0 15px 1px rgba(251, 191, 36, 0.15)" 
                  : "0 8px 20px -6px rgba(129, 140, 248, 0.12)"
              }}
              className={`relative border rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 ${
                badge.unlocked 
                  ? 'bg-[#1E1E24] border-amber-500/20 shadow-lg shadow-amber-500/[0.02]' 
                  : 'bg-[#141416]/50 border-white/5 opacity-75'
              }`}
            >
              <div>
                {/* Badge top status indicators */}
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-2.5 rounded-xl border ${badge.bgHex} transition-transform duration-300 ${badge.unlocked ? 'scale-105' : 'grayscale'}`}>
                    <Icon className={`w-5 h-5 ${badge.colorClass}`} />
                  </div>
                  {badge.unlocked ? (
                    <span className="inline-flex items-center text-[9px] uppercase font-bold tracking-wider text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 shadow-sm animate-pulse">
                      <Check className="w-2.5 h-2.5 mr-0.5 font-bold" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[9px] uppercase font-semibold tracking-wider text-white/40 bg-white/5 px-1.5 py-0.5 rounded-md">
                      <Lock className="w-2.5 h-2.5 mr-0.5" /> Locked
                    </span>
                  )}
                </div>

                {/* Badge text */}
                <h3 className={`font-semibold text-sm leading-tight ${badge.unlocked ? 'text-amber-200' : 'text-[#F3F4F6]/70'}`}>
                  {badge.title}
                </h3>
                <p className="text-[#9CA3AF] text-[11px] mt-1.5 leading-relaxed">
                  {badge.description}
                </p>
              </div>

              {/* Progress bars inside locked or partially completed items */}
              <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono select-none">
                  <span className="text-white/40">{badge.progress.label}</span>
                  <span className={badge.unlocked ? 'text-amber-400 font-semibold' : 'text-[#9CA3AF]'}>
                    {badge.progress.current} <span className="text-white/20">/ {badge.progress.required}</span>
                  </span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      badge.unlocked ? 'bg-amber-400' : 'bg-[#818CF8]'
                    }`} 
                    style={{ width: `${unlockPercent}%` }}
                  />
                </div>
              </div>

            </motion.div>
          );
        })}
      </div>

    </div>
  );
}
