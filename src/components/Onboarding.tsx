import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { Sparkles, ArrowRight, ShieldCheck, Lock, User, Key, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OnboardingProps {
  onSave: (profile: StudentProfile) => void;
}

const POPULAR_INTERESTS = [
  'Public Speaking', 'Emotional Intelligence', 'Career Planning', 
  'Habit Building', 'Leadership & Teamwork', 'Negotiation Skills', 
  'Creative Thinking', 'Time Management', 'Conflict Resolution'
];

export default function Onboarding({ onSave }: OnboardingProps) {
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  
  // Sign Up states
  const [name, setName] = useState('');
  const [age, setAge] = useState('20');
  const [grade, setGrade] = useState('College Sophomore');
  const [careerGoal, setCareerGoal] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpError, setSignUpError] = useState('');
  const [step, setStep] = useState(1);

  // Login states
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');
    const normalizedName = name.trim();
    if (!normalizedName || !careerGoal) return;
    if (signUpPassword.length < 4) {
      setSignUpError('Security passcode must be at least 4 characters long.');
      setStep(1);
      return;
    }

    // Check if name already exists in the multi-user secure registry
    const registryStr = localStorage.getItem('aura_secured_registry') || '{}';
    let registry;
    try {
      registry = JSON.parse(registryStr);
    } catch {
      registry = {};
    }
    const lowercaseName = normalizedName.toLowerCase();
    if (registry[lowercaseName]) {
      setSignUpError('A student profile with this name already exists. Please login or choose a different name.');
      setStep(1);
      return;
    }

    const newProfile: StudentProfile = {
      name: normalizedName,
      age: parseInt(age) || 20,
      grade,
      careerGoal,
      interests: interests.length > 0 ? interests : ['Personal Growth']
    };

    // Save user to secured registry
    registry[lowercaseName] = {
      username: normalizedName,
      passcode: signUpPassword,
      profile: newProfile
    };
    localStorage.setItem('aura_secured_registry', JSON.stringify(registry));
    localStorage.setItem('aura_active_username', normalizedName);

    onSave(newProfile);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const normalizedName = loginName.trim();
    if (!normalizedName) {
      setLoginError('Please enter a valid student profile name.');
      return;
    }
    if (loginPassword.length < 4) {
      setLoginError('Password must be at least 4 characters long.');
      return;
    }

    // Migration of legacy user data if any
    const migrateLegacyUser = (lowerName: string) => {
      const legacyProfileStr = localStorage.getItem('growth_student_profile');
      if (legacyProfileStr) {
        try {
          const profile = JSON.parse(legacyProfileStr);
          if (profile && profile.name && profile.name.toLowerCase() === lowerName) {
            const registryStr = localStorage.getItem('aura_secured_registry') || '{}';
            const registry = JSON.parse(registryStr);
            if (!registry[lowerName]) {
              registry[lowerName] = {
                username: profile.name,
                passcode: '1234', // default passcode so legacy user can log in with "1234"
                profile: profile
              };
              localStorage.setItem('aura_secured_registry', JSON.stringify(registry));
            }

            // Copy all old global tracking metrics to partitioned records
            const legacyKeys = [
              'growth_student_profile',
              'growth_challenges',
              'growth_habits',
              'growth_chat_history',
              'growth_report',
              'growth_notifications',
              'unlocked_badge_ids',
              'pushed_alerts_history'
            ];
            legacyKeys.forEach(key => {
              const val = localStorage.getItem(key);
              if (val !== null) {
                localStorage.setItem(`user_${lowerName}_${key}`, val);
              }
            });

            // Clean up old style keys only when migrating successfully to keep clean environment
            legacyKeys.forEach(key => {
              localStorage.removeItem(key);
            });
          }
        } catch (e) {
          console.error("Migration error:", e);
        }
      }
    };

    const lowercaseName = normalizedName.toLowerCase();
    migrateLegacyUser(lowercaseName);

    // Check profile in registry
    const registryStr = localStorage.getItem('aura_secured_registry') || '{}';
    let registry;
    try {
      registry = JSON.parse(registryStr);
    } catch {
      registry = {};
    }
    const userEntry = registry[lowercaseName];

    if (userEntry) {
      if (userEntry.passcode === loginPassword) {
        localStorage.setItem('aura_active_username', userEntry.username);
        onSave(userEntry.profile);
      } else {
        setLoginError('Incorrect password. Please verify your student credentials.');
      }
    } else {
      // Allow seamless fallback or guidance
      setLoginError("Student profile not found. If this is your first time, please select 'Create Profile' to sign up.");
    }
  };

  return (
    <div id="onboarding-viewport" className="flex flex-col items-center justify-center min-h-[82vh] px-4 py-8 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Auth Toggle Tab Bar */}
      <div className="flex bg-[#0E0E12]/90 p-1.5 rounded-2xl mb-8 border border-white/10 shadow-2xl scale-95 md:scale-100 select-none relative z-10">
        <button
          type="button"
          onClick={() => { setAuthMode('signup'); setLoginError(''); }}
          className={`px-6 py-3 rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 cursor-pointer ${
            authMode === 'signup'
              ? 'bg-gradient-to-r from-[#6366F1] to-[#818CF8] text-white shadow-lg shadow-indigo-500/20'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Create Profile
        </button>
        <button
          type="button"
          onClick={() => { setAuthMode('login'); setLoginError(''); }}
          className={`px-6 py-3 rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 cursor-pointer ${
            authMode === 'login'
              ? 'bg-gradient-to-r from-[#6366F1] to-[#818CF8] text-white shadow-lg shadow-indigo-500/20'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          Secure Login
        </button>
      </div>

      <div className="w-full max-w-xl bg-[#0F0F13]/90 border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden transition-all duration-300 backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-40" />
        
        {/* Ambient glow accent */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Header content */}
        <div className="text-center mb-8 relative z-10">
          <div className="relative inline-flex items-center justify-center mb-4">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-[#818CF8] rounded-2xl blur-md opacity-40 animate-pulse" />
            <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#070709] border border-white/10 text-[#818CF8] shadow-inner">
              {authMode === 'signup' ? <Sparkles className="w-6 h-6 text-cyan-400" /> : <ShieldCheck className="w-6 h-6 text-indigo-400" />}
            </div>
          </div>
          <h1 className="font-display text-2xl font-black text-white tracking-tight">
            {authMode === 'signup' ? 'Meet Your AI Growth Mentor' : 'Resume Your Mentoring'}
          </h1>
          <p className="text-[#9CA3AF] text-xs font-medium mt-2.5 max-w-sm mx-auto leading-relaxed italic">
            {authMode === 'signup' 
              ? '"Developing Better Humans, Not Just Better Students."' 
              : 'Welcome back! Log in to restore your growth streaks, challenges, and coaching conversations.'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {authMode === 'signup' ? (
            <motion.div
              key="signup-panel"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              transition={{ duration: 0.25 }}
            >
              {/* Step indicator dots */}
              <div className="flex justify-center space-x-2 mb-8 select-none">
                <span className={`w-10 h-1.5 rounded-full transition-all duration-300 ${step === 1 ? 'bg-[#818CF8]' : 'bg-white/10'}`} />
                <span className={`w-10 h-1.5 rounded-full transition-all duration-300 ${step === 2 ? 'bg-[#818CF8]' : 'bg-white/10'}`} />
              </div>

              <form onSubmit={handleFinish} className="space-y-6">
                {step === 1 ? (
                  <div className="space-y-6">
                    {signUpError && (
                      <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
                        {signUpError}
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">What is your Name?</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#9CA3AF]/40" />
                        <input
                          id="client-name-input"
                          type="text"
                          required
                          placeholder="e.g. Alex Rivera"
                          className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                          value={name}
                          onChange={e => setName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">Age</label>
                        <input
                          id="client-age-input"
                          type="number"
                          min="12"
                          max="100"
                          className="w-full px-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                          value={age}
                          onChange={e => setAge(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">Educational Grade</label>
                        <select
                          id="client-grade-select"
                          className="w-full px-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                          value={grade}
                          onChange={e => setGrade(e.target.value)}
                        >
                          <option className="bg-[#1A1A1E]">Middle School Student</option>
                          <option className="bg-[#1A1A1E]">High School Freshman</option>
                          <option className="bg-[#1A1A1E]">High School Sophomore</option>
                          <option className="bg-[#1A1A1E]">High School Junior</option>
                          <option className="bg-[#1A1A1E]">High School Senior</option>
                          <option className="bg-[#1A1A1E]">College Freshman</option>
                          <option className="bg-[#1A1A1E]">College Sophomore</option>
                          <option className="bg-[#1A1A1E]">College Junior</option>
                          <option className="bg-[#1A1A1E]">College Senior</option>
                          <option className="bg-[#1A1A1E]">Graduate Student (Master's)</option>
                          <option className="bg-[#1A1A1E]">Doctoral Candidate (PhD)</option>
                          <option className="bg-[#1A1A1E]">Lifelong / Professional Learner</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">Primary Career or Life Goal</label>
                      <input
                        id="client-goal-input"
                        type="text"
                        required
                        placeholder="e.g. Become a confidence coach, tech founder"
                        className="w-full px-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                        value={careerGoal}
                        onChange={e => setCareerGoal(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">Create Safety Passcode (min 4 characters)</label>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#9CA3AF]/40" />
                        <input
                          id="client-passcode-input"
                          type="password"
                          required
                          placeholder="e.g. ••••"
                          className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                          value={signUpPassword}
                          onChange={e => setSignUpPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    <button
                      id="next-step-button"
                      type="button"
                      disabled={!name || !careerGoal || signUpPassword.length < 4}
                      onClick={() => setStep(2)}
                      className="w-full mt-2 cursor-pointer inline-flex items-center justify-center px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 disabled:opacity-40 text-white text-sm font-semibold tracking-wide transition-all duration-200 shadow-lg shadow-[#818CF8]/10"
                    >
                      Choose Growth Areas <ArrowRight className="w-4 h-4 ml-2" />
                    </button>



                    <button
                      type="button"
                      className="hidden"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.579-7.859-7.994s3.53-7.995 7.859-7.995c2.465 0 4.12 1.025 5.058 1.926l3.245-3.13C18.3 1.91 15.54 1 12.24 1 6.033 1 1 6.033 1 12.25s5.033 11.25 11.24 11.25c6.478 0 10.793-4.537 10.793-10.99 0-.74-.08-1.3-.176-1.855H12.24z"/>
                      </svg>
                      <span>Sign Up with Gmail</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-3 font-mono">Select topics that interest you most:</label>
                      <div className="flex flex-wrap gap-2.5">
                        {POPULAR_INTERESTS.map(interest => {
                          const isSelected = interests.includes(interest);
                          return (
                            <button
                              key={interest}
                              type="button"
                              onClick={() => toggleInterest(interest)}
                              className={`px-4 py-2.5 text-xs rounded-2xl border transition-all duration-150 cursor-pointer ${
                                isSelected 
                                  ? 'bg-[#818CF8]/20 border-[#818CF8]/50 text-[#818CF8] font-semibold shadow-inner' 
                                  : 'border-white/5 hover:border-white/10 text-[#9CA3AF] bg-white/5 hover:bg-white/10'
                              }`}
                            >
                              {interest}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex space-x-3 pt-4">
                      <button
                        id="back-step-button"
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-6 py-3.5 rounded-2xl border border-white/10 hover:border-white/20 text-[#9CA3AF] text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer hover:bg-white/5"
                      >
                        Back
                      </button>
                      <button
                        id="finish-step-button"
                        type="submit"
                        className="flex-1 cursor-pointer inline-flex items-center justify-center px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-sm font-semibold tracking-wide transition-all duration-200 shadow-lg shadow-[#818CF8]/10"
                      >
                        Begin Coaching With Snow <Sparkles className="w-4 h-4 ml-2" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="login-panel"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
            >
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                
                {loginError && (
                  <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
                    {loginError}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">Student Profile Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#9CA3AF]/40" />
                    <input
                      id="login-name-input"
                      type="text"
                      required
                      placeholder="e.g. Alex Rivera"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                      value={loginName}
                      onChange={e => setLoginName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2 font-mono">Personal Access Password</label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#9CA3AF]/40" />
                    <input
                      id="login-password-input"
                      type="password"
                      required
                      placeholder="Enter safety passcode"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-white/10 text-[#F3F4F6] placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/25 focus:border-[#818CF8] bg-[#0F0F12] transition-all"
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  id="submit-secure-login-btn"
                  type="submit"
                  className="w-full cursor-pointer inline-flex items-center justify-center px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-sm font-semibold tracking-wide transition-all duration-200 shadow-lg shadow-[#818CF8]/10"
                >
                  Retrieve Aura Workspace <ShieldCheck className="w-4 h-4 ml-2" />
                </button>

                <div className="hidden">
                  <div className="flex-grow border-t border-white/5"></div>
                  <span className="flex-shrink mx-4 text-[9px] uppercase tracking-widest text-[#9CA3AF] font-bold font-mono">Or Use Google SSO</span>
                  <div className="flex-grow border-t border-white/5"></div>
                </div>

                <button
                  type="button"
                  className="hidden"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.579-7.859-7.994s3.53-7.995 7.859-7.995c2.465 0 4.12 1.025 5.058 1.926l3.245-3.13C18.3 1.91 15.54 1 12.24 1 6.033 1 1 6.033 1 12.25s5.033 11.25 11.24 11.25c6.478 0 10.793-4.537 10.793-10.99 0-.74-.08-1.3-.176-1.855H12.24z"/>
                  </svg>
                  <span>Sign In with Gmail</span>
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
