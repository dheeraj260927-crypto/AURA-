import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { User, Shield, Target, Award, Check, Sun, Moon, Monitor, LogOut } from 'lucide-react';

interface StudentProfileViewProps {
  profile: StudentProfile;
  onUpdate: (profile: StudentProfile) => void;
  themePreference: 'light' | 'dark' | 'system';
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  onLogout: () => void;
}

const ALL_INTEREST_OPTIONS = [
  'Public Speaking', 'Emotional Intelligence', 'Career Planning', 
  'Habit Building', 'Leadership & Teamwork', 'Negotiation Skills', 
  'Creative Thinking', 'Time Management', 'Conflict Resolution'
];

export default function StudentProfileView({
  profile,
  onUpdate,
  themePreference,
  onThemeChange,
  onLogout
}: StudentProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age.toString());
  const [grade, setGrade] = useState(profile.grade);
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [saved, setSaved] = useState(false);

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !careerGoal) return;
    onUpdate({
      name,
      age: parseInt(age) || 20,
      grade,
      careerGoal,
      interests: interests.length > 0 ? interests : ['Personal Growth']
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div id="student-profile-view" className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in text-[#F3F4F6]">
      
      {/* Left Info Column */}
      <div className="md:col-span-1 space-y-4">
        <div className="bg-gradient-to-b from-[#111116] to-[#0A0A0D] border border-white/10 rounded-3xl p-6 shadow-xl text-center space-y-4 relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-[#818CF8]" />
          
          <div className="relative">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl mx-auto pointer-events-none" />
            <div className="relative w-20 h-20 bg-gradient-to-tr from-[#6366F1]/10 to-[#818CF8]/10 text-[#818CF8] rounded-2xl flex items-center justify-center font-black text-2xl mx-auto shadow-inner border border-[#818CF8]/25 group-hover:scale-105 transition-transform duration-300">
              {name.charAt(0) || 'S'}
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-white mb-0.5">{name || 'Student'}</h2>
            <p className="text-xs text-[#9CA3AF] font-mono">{grade}</p>
          </div>

          <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-2 text-center">
            <div className="bg-[#070709] border border-white/5 p-2.5 rounded-xl">
              <span className="text-[10px] text-[#9CA3AF] uppercase tracking-wide block font-mono">Age</span>
              <span className="text-white font-bold text-xs">{age}</span>
            </div>
            <div className="bg-[#070709] border border-white/5 p-2.5 rounded-xl">
              <span className="text-[10px] text-[#9CA3AF] uppercase tracking-wide block font-mono">Interests</span>
              <span className="text-white font-bold text-xs">{interests.length} logged</span>
            </div>
          </div>
        </div>

        {/* Info Credentials card */}
        <div className="bg-gradient-to-b from-[#111116] to-[#0A0A0D] border border-white/10 rounded-3xl p-5 shadow-xl space-y-3">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">Coaching Framework</span>
          <div className="space-y-3">
            <div className="flex items-start">
              <Shield className="w-4 h-4 text-cyan-400 mr-2.5 shrink-0 mt-0.5" />
              <p className="text-xs text-[#9CA3AF] leading-relaxed font-semibold">
                Your data is stored locally inside your browser safe context. Active integrations sync directly to sandboxed services.
              </p>
            </div>
            <div className="flex items-start">
              <Target className="w-4 h-4 text-[#818CF8] mr-2.5 shrink-0 mt-0.5" />
              <p className="text-xs text-[#9CA3AF] leading-relaxed font-semibold">
                Setting specific interests unlocks dynamic AI-personalized categories and shapes challenge difficulty thresholds.
              </p>
            </div>
          </div>
        </div>

        {/* Theme Preferences Card */}
        <div className="bg-gradient-to-b from-[#111116] to-[#0A0A0D] border border-white/10 rounded-3xl p-5 shadow-xl space-y-3 select-none">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">Theme Preference</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ].map((t) => {
              const active = themePreference === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id as any)}
                  className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#818CF8]/10 border-[#818CF8]/40 text-[#818CF8] font-bold'
                      : 'bg-[#070709] border-[#070709] text-[#9CA3AF] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mb-1" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Account Actions Card (Secure Log Out) */}
        <div className="bg-gradient-to-b from-[#111116] to-[#0A0A0D] border border-white/10 rounded-3xl p-5 shadow-xl space-y-3 select-none">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">System Account</span>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/30 text-red-400 font-bold text-xs rounded-2xl transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Secure Log Out</span>
          </button>
        </div>
      </div>

      {/* Main Settings Edit Form */}
      <form onSubmit={handleSave} className="md:col-span-2 bg-[#0F0F13]/90 border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Student Coaching Profile</h2>
          <p className="text-xs text-[#9CA3AF] mt-1 font-semibold italic">Edit academic metrics, aspirations, and interests to realign AI algorithms.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5 font-mono">First / Last Name</label>
            <input
              id="profile-name-field"
              type="text"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#818CF8]/20 focus:border-[#818CF8] transition-all bg-[#0F0F12]"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5 font-mono">Age</label>
              <input
                id="profile-age-field"
                type="number"
                min="12"
                className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#818CF8]/20 focus:border-[#818CF8] transition-all bg-[#0F0F12]"
                value={age}
                onChange={e => setAge(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5 font-mono">Academic status</label>
              <select
                id="profile-grade-field"
                className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#818CF8]/20 focus:border-[#818CF8] transition-all bg-[#0F0F12]"
                value={grade}
                onChange={e => setGrade(e.target.value)}
              >
                <option>Middle School Student</option>
                <option>High School Freshman</option>
                <option>High School Sophomore</option>
                <option>High School Junior</option>
                <option>High School Senior</option>
                <option>College Freshman</option>
                <option>College Sophomore</option>
                <option>College Junior</option>
                <option>College Senior</option>
                <option>Graduate Student (Master's)</option>
                <option>Doctoral Candidate (PhD)</option>
                <option>Lifelong / Professional Learner</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1.5 font-mono">Primary Career / Life Aspirations</label>
          <input
            id="profile-goal-field"
            type="text"
            required
            className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#818CF8]/20 focus:border-[#818CF8] transition-all bg-[#0F0F12]"
            value={careerGoal}
            onChange={e => setCareerGoal(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-2.5 font-mono">Growth Focus Areas</label>
          <div className="flex flex-wrap gap-2">
            {ALL_INTEREST_OPTIONS.map((interest) => {
              const active = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 rounded-full border text-xs transition-all duration-150 cursor-pointer ${
                    active 
                      ? 'bg-[#818CF8]/20 border-[#818CF8]/45 text-[#818CF8] font-semibold' 
                      : 'bg-white/5 border-white/5 text-[#9CA3AF] hover:border-white/10 hover:text-white'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button
            id="save-profile-btn"
            type="submit"
            className="inline-flex items-center space-x-1.5 px-6 py-3 bg-[#818CF8] hover:bg-[#818CF8]/90 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#818CF8]/10 transition-all duration-150 cursor-pointer"
          >
            {saved ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#34D399]" />
                <span>Saved Changes!</span>
              </>
            ) : (
              <span>Update Profile</span>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
