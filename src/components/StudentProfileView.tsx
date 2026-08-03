import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { User, Shield, Target, Award, Check, Sun, Moon, Monitor, LogOut, RotateCcw, AlertTriangle, Undo2 } from 'lucide-react';

interface StudentProfileViewProps {
  profile: StudentProfile;
  onUpdate: (profile: StudentProfile) => void;
  themePreference: 'light' | 'dark' | 'system';
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  onLogout: () => void;
  onResetProfileData: () => void;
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
  onLogout,
  onResetProfileData
}: StudentProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age.toString());
  const [grade, setGrade] = useState(profile.grade);
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [saved, setSaved] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [previousValues, setPreviousValues] = useState<{
    name: string;
    age: string;
    grade: string;
    careerGoal: string;
    interests: string[];
  } | null>(null);
  const [showUndoToast, setShowUndoToast] = useState(false);

  const toggleInterest = (interest: string) => {
    const updatedInterests = interests.includes(interest)
      ? interests.filter(i => i !== interest)
      : [...interests, interest];
    setInterests(updatedInterests);
    
    // Auto-save update for interest selection
    triggerSaveWithHistory(name, age, grade, careerGoal, updatedInterests);
  };

  const triggerSaveWithHistory = (
    newName: string, 
    newAge: string, 
    newGrade: string, 
    newGoal: string, 
    newInterests: string[]
  ) => {
    if (!newName || !newGoal) return;

    // Save previous snapshot for undo
    setPreviousValues({
      name: profile.name,
      age: profile.age.toString(),
      grade: profile.grade,
      careerGoal: profile.careerGoal,
      interests: [...profile.interests]
    });

    onUpdate({
      name: newName,
      age: parseInt(newAge) || 20,
      grade: newGrade,
      careerGoal: newGoal,
      interests: newInterests.length > 0 ? newInterests : ['Personal Growth']
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaveWithHistory(name, age, grade, careerGoal, interests);
  };

  const handleUndo = () => {
    if (!previousValues) return;

    const restoredName = previousValues.name;
    const restoredAge = previousValues.age;
    const restoredGrade = previousValues.grade;
    const restoredGoal = previousValues.careerGoal;
    const restoredInterests = [...previousValues.interests];

    setName(restoredName);
    setAge(restoredAge);
    setGrade(restoredGrade);
    setCareerGoal(restoredGoal);
    setInterests(restoredInterests);

    onUpdate({
      name: restoredName,
      age: parseInt(restoredAge) || 20,
      grade: restoredGrade,
      careerGoal: restoredGoal,
      interests: restoredInterests.length > 0 ? restoredInterests : ['Personal Growth']
    });

    setPreviousValues(null);
    setShowUndoToast(true);
    setTimeout(() => setShowUndoToast(false), 2500);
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
      <form 
        onSubmit={handleSave} 
        className={`md:col-span-2 bg-[#0F0F13]/90 border rounded-3xl p-6 md:p-8 shadow-xl space-y-6 transition-all duration-300 relative overflow-hidden ${
          saved 
            ? 'border-emerald-500/60 ring-2 ring-emerald-500/30 shadow-[0_0_35px_rgba(16,185,129,0.25)] animate-success-pulse' 
            : 'border-white/10'
        }`}
      >
        {saved && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 animate-pulse" />
        )}

        <div>
          <h2 className="font-display text-xl font-bold text-white flex flex-wrap items-center justify-between gap-2">
            <span>Student Coaching Profile</span>
            <div className="flex items-center space-x-2">
              {previousValues && (
                <button
                  id="undo-profile-update-btn"
                  type="button"
                  onClick={handleUndo}
                  className="text-xs font-mono font-bold text-amber-300 hover:text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 px-3 py-1 rounded-full flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm animate-fade-in"
                  title="Restore previous profile values prior to last save/update"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo Last Update</span>
                </button>
              )}

              {saved && (
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center space-x-1 animate-fade-in">
                  <Check className="w-3.5 h-3.5 mr-1" />
                  Profile Updated
                </span>
              )}
            </div>
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-1 font-semibold italic">Edit academic metrics, aspirations, and interests to realign AI algorithms.</p>
        </div>

        {showUndoToast && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 flex items-center justify-between text-xs text-amber-200 animate-fade-in font-medium">
            <div className="flex items-center space-x-2">
              <Undo2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Restored previous profile values prior to auto-save/update!</span>
            </div>
            <span className="text-[10px] font-mono text-amber-400/80 font-bold uppercase">Restored</span>
          </div>
        )}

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

        <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:justify-between items-center gap-3">
          <button
            id="reset-profile-data-btn"
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 hover:border-red-500/40 text-red-400 hover:text-red-300 font-semibold text-xs rounded-xl transition-all duration-150 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Profile Data</span>
          </button>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {previousValues && (
              <button
                id="undo-form-changes-btn"
                type="button"
                onClick={handleUndo}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 text-amber-300 font-semibold text-xs rounded-xl transition-all duration-150 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo Changes</span>
              </button>
            )}

            <button
              id="save-profile-btn"
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-6 py-2.5 bg-[#818CF8] hover:bg-[#818CF8]/90 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#818CF8]/10 transition-all duration-150 cursor-pointer"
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
        </div>

      </form>

      {/* RESET PROFILE CONFIRMATION MODAL */}
      {showResetConfirm && (
        <div id="reset-profile-confirmation-dialog" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fade-in">
          <div className="relative w-full max-w-md bg-[#16161E] border border-red-500/35 rounded-3xl p-7 shadow-2xl overflow-hidden text-center space-y-6">
            
            {/* Red accent glowing background */}
            <div className="absolute right-0 top-0 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute left-0 bottom-0 w-48 h-48 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Glowing red circle warning icon */}
            <div className="relative mx-auto w-14 h-14 bg-red-500/15 border border-red-500/30 text-red-400 rounded-full flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] font-bold text-white items-center justify-center select-none">!</span>
              </span>
            </div>

            <div className="space-y-2 relative z-10">
              <h4 className="font-display font-extrabold text-lg text-white leading-tight">Reset Profile & Progress Data?</h4>
              <p className="text-xs text-red-300 font-mono uppercase tracking-widest text-center font-bold">Irreversible Action</p>
            </div>

            <p className="text-xs text-[#9CA3AF] leading-relaxed max-w-sm mx-auto relative z-10">
              This will completely wipe your local student profile, career objectives, custom interests, daily habit streaks, micro-challenge completions, and mentor chat dialogues from this browser partition.
              <br/><br/>
              Are you sure you want to proceed and restart your Aura Cognitive journey?
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 relative z-10">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 cursor-pointer py-3 text-xs font-bold uppercase tracking-wider text-[#9CA3AF] bg-[#22222E] hover:text-white rounded-xl transition-all"
              >
                Cancel & Keep
              </button>
              
              <button
                type="button"
                id="confirm-reset-profile-data-btn"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetProfileData();
                }}
                className="flex-1 cursor-pointer py-3 text-xs font-bold uppercase tracking-wider text-white bg-red-500 hover:bg-red-600 rounded-xl transition-all"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
