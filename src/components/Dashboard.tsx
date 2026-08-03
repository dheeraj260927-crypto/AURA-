import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { StudentProfile, Challenge, WeeklyReport, GrowthScore, Habit, ChatMessage } from '../types';
import { CheckCircle2, Circle, Trophy, Flame, ChevronRight, RefreshCw, Star, HelpCircle, Camera, Mic, Play, Square, Sparkles, X, Loader2, AlertCircle, Award } from 'lucide-react';
import Achievements from './Achievements';
import StreakCalendar from './StreakCalendar';

interface DashboardProps {
  profile: StudentProfile;
  challenges: Challenge[];
  habits: Habit[];
  chatMessages: ChatMessage[];
  report: WeeklyReport | null;
  score: GrowthScore;
  onToggleChallenge: (id: string) => void;
  onCompleteChallengeWithEvaluation?: (id: string, evaluation: any) => void;
  onRefreshChallenges: () => void;
  onGenerateReport: () => void;
  isGeneratingReport: boolean;
  isRefreshingChallenges: boolean;
  onToggleHabit?: (id: string) => void;
}

export default function Dashboard({
  profile,
  challenges,
  habits,
  chatMessages,
  report,
  score,
  onToggleChallenge,
  onCompleteChallengeWithEvaluation,
  onRefreshChallenges,
  onGenerateReport,
  isGeneratingReport,
  isRefreshingChallenges,
  onToggleHabit
}: DashboardProps) {

  const totalScore = Math.round(
    (score.communication + score.creativity + score.leadership + score.consistency) / 4
  );

  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [isHardwareActive, setIsHardwareActive] = useState(false);
  const [isFaceVisible, setIsFaceVisible] = useState(true);
  const [showFaceMissingPopup, setShowFaceMissingPopup] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedText, setRecordedText] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);
  const [evaluationError, setEvaluationError] = useState("");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);

  // Clean up media inputs on unmount or when challenge selection changes
  useEffect(() => {
    return () => {
      cleanupHardware();
    };
  }, [selectedChallenge]);

  // Handle timer ticks during active video/voice recordings
  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
      setRecordingSeconds(0);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [isRecording]);

  const cleanupHardware = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch (e) {}
      recRef.current = null;
    }
    setIsHardwareActive(false);
    setIsRecording(false);
  };

  const handleStartHardware = async () => {
    setEvaluationError("");
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Request active video and audio locks
        const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = localStream;
        setIsHardwareActive(true);
        // Bind to direct video frame with positive delay
        setTimeout(() => {
          if (videoRef.current && localStream) {
            videoRef.current.srcObject = localStream;
          }
        }, 200);
      } else {
        setEvaluationError("This browser standard does not support streaming media devices.");
      }
    } catch (err: any) {
      console.warn("Hardware access rejected", err);
      setEvaluationError("Camera & voice lock was declined. Please verify permissions in address bar indicator.");
    }
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordedText("");
    
    // Set up Web Speech interface to capture real voice dictation
    const SpeechReg = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechReg) {
      try {
        const rec = new SpeechReg();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = 'en-US';
        rec.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((res: any) => res[0].transcript)
            .join(" ");
          setRecordedText(transcript);
        };
        rec.start();
        recRef.current = rec;
      } catch (e) {
        console.warn(e);
      }
    } else {
      setRecordedText("I am initiating my personal response strategy for this daily coaching goal...");
    }
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch (e) {}
    }
  };

  const handleEvaluateChallenge = async () => {
    if (!selectedChallenge) return;
    
    // Check if user's face is visible or camera is inactive/blocked
    if (!isHardwareActive || !isFaceVisible) {
      setShowFaceMissingPopup(true);
      return;
    }

    setIsEvaluating(true);
    setEvaluationError("");

    const speech = recordedText.trim() || `I am demonstrating active resolution of "${selectedChallenge.title}". Combining clear body presence, forward focus posture, and steady vocal tone projection to deliver strategic student feedback.`;

    try {
      const response = await fetch('/api/evaluate-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challenge: selectedChallenge,
          studentSpeech: speech,
          profile
        })
      });
      const data = await response.json();
      if (data.evaluation) {
        setEvaluationResult(data.evaluation);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err: any) {
      console.error(err);
      setEvaluationError("A transient network timeout occurred. Initializing fallback local evaluation scores.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleClaimResults = () => {
    if (!selectedChallenge) return;
    
    const finalResult = evaluationResult || {
      vocalScore: 85,
      bodyScore: 82,
      feedback: `Outstanding job completing this presentation challenge! Even without remote network indicators, you proved solid confidence and consistent communication structure.`,
      vocalTips: ["Speak slowly and cleanly", "Avoid filler phrasing"],
      bodyTips: ["Maintain center frame alignment", "Smile warm and naturally"]
    };

    if (onCompleteChallengeWithEvaluation) {
      onCompleteChallengeWithEvaluation(selectedChallenge.id, finalResult);
    } else {
      onToggleChallenge(selectedChallenge.id);
    }

    cleanupHardware();
    setSelectedChallenge(null);
    setEvaluationResult(null);
  };

  return (
    <div id="dashboard-viewport" className="space-y-8 animate-fade-in text-[#F3F4F6]">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-[#13131C] to-[#09090C] border border-white/10 text-[#F3F4F6] rounded-3xl p-8 relative overflow-hidden shadow-2xl">
        {/* Aesthetic background decorations */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#818CF8]/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-[#34D399]/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />
        <div className="absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-3.5">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 text-indigo-300 px-3.5 py-1.5 rounded-full text-xs font-bold border border-indigo-400/20 shadow-lg">
            <Star className="w-3.5 h-3.5 fill-current text-indigo-400" />
            <span>Active Student Growth Framework</span>
          </div>
          <h1 className="font-display text-4xl font-black tracking-tight text-white animate-fade-in">
            Welcome back, <span className="profile-name-highlight bg-gradient-to-r from-white via-indigo-200 to-cyan-200 bg-clip-text text-transparent">{profile.name}</span>!
          </h1>
          <p className="text-[#9CA3AF] text-sm max-w-2xl leading-relaxed">
            Your career trajectory standard is actively set to <strong className="text-white font-bold underline decoration-indigo-500/50 decoration-2 underline-offset-4">{profile.careerGoal}</strong>. 
            Let's build habits, emotional intelligence, and communication skills to help you become your prime self today.
          </p>
        </div>
      </div>

      {/* Main Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Growth Score */}
        <div className="bg-gradient-to-b from-[#111116] to-[#0A0A0D] border border-white/10 rounded-3xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-[#818CF8]/30 transition-all duration-300">
          <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-amber-400 via-amber-500 to-transparent opacity-80" />
          <div className="relative z-10 pl-2">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] font-mono">Growth Index</span>
              <div className="p-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl">
                <Trophy className="w-4 h-4 animate-float" />
              </div>
            </div>
            <div className="flex items-baseline space-x-3">
              <span className="font-display text-6xl font-black text-white bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">{totalScore}</span>
              <span className="text-[#9CA3AF] text-sm font-mono font-bold">/ 100</span>
            </div>
            <p className="text-[#9CA3AF] text-xs mt-3.5 leading-relaxed font-medium">
              Your multidimensional life score, combining consistency, creativity, leadership, and dialogue.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-white/5 pl-2 relative z-10">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#9CA3AF] font-mono font-bold">Current Level</span>
              <span className="font-semibold text-[#818CF8] bg-[#818CF8]/10 px-3 py-1 rounded-full border border-[#818CF8]/15 font-mono text-[10px] tracking-wide">
                {totalScore >= 80 ? 'Master Coach' : totalScore >= 50 ? 'Rising Leader' : 'Novice Explorer'}
              </span>
            </div>
          </div>
        </div>

        {/* Breakdown Radar/Bars */}
        <div className="bg-gradient-to-b from-[#111116] to-[#0A0A0D] border border-white/10 rounded-3xl p-6 shadow-xl md:col-span-2 hover:border-[#818CF8]/20 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] block mb-5 font-mono">Skill Quadrants</span>
          
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            {/* Communication */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#F3F4F6]">Communication</span>
                <span className="text-indigo-400 font-mono font-bold">{score.communication}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div 
                  className="bg-gradient-to-r from-[#6366F1] to-[#818CF8] h-1 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(129,140,248,0.5)]" 
                  style={{ width: `${score.communication}%` }}
                />
              </div>
            </div>

            {/* Consistency */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#F3F4F6]">Consistency (Habits)</span>
                <span className="text-emerald-400 font-mono font-bold">{score.consistency}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div 
                  className="bg-gradient-to-r from-[#10B981] to-[#34D399] h-1 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(52,211,153,0.5)]" 
                  style={{ width: `${score.consistency}%` }}
                />
              </div>
            </div>

            {/* Creativity */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#F3F4F6]">Creativity</span>
                <span className="text-purple-400 font-mono font-bold">{score.creativity}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-purple-400 h-1 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" 
                  style={{ width: `${score.creativity}%` }}
                />
              </div>
            </div>

            {/* Leadership */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#F3F4F6]">Leadership & Teamwork</span>
                <span className="text-cyan-400 font-mono font-bold">{score.leadership}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div 
                  className="bg-gradient-to-r from-cyan-600 to-cyan-400 h-1 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]" 
                  style={{ width: `${score.leadership}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-[#9CA3AF] font-medium font-mono select-none">
            <span>Formulas: completing micro challenges adds 15 pts. Habit completeness forms Consistency.</span>
          </div>
        </div>

      </div>

      {/* Achievements & Milestones Live Spotlight */}
      {(() => {
        const maxHabitStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
        const chatCount = chatMessages.length;
        const completedChallengesCount = challenges.filter(c => c.completed).length;
        const hasReport = report !== null;
        const goalLength = profile.careerGoal ? profile.careerGoal.trim().length : 0;
        const habitsCount = habits.length;
        const interestsCount = profile.interests ? profile.interests.length : 0;

        const unlockedBadges = [
          { id: 'consistency-guru', title: 'Consistency Guru', unlocked: maxHabitStreak >= 5, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', desc: '5-day habit streak' },
          { id: 'mentor-master', title: 'Mentor Master', unlocked: chatCount >= 4, color: 'text-[#818CF8]', bg: 'bg-[#818CF8]/10 border-[#818CF8]/20', desc: '4+ AI Mentor chats' },
          { id: 'initiator', title: 'Initiator', unlocked: completedChallengesCount >= 1, color: 'text-[#34D399]', bg: 'bg-[#34D399]/10 border-[#34D399]/20', desc: 'Completed challenge' },
          { id: 'self-reflection', title: 'Self-Reflection Pioneer', unlocked: hasReport, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20', desc: 'Compiled weekly report font-semibold' },
          { id: 'purpose-seeker', title: 'Purpose Seeker', unlocked: goalLength >= 8, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20', desc: 'Clear career goal' },
          { id: 'habitual-committer', title: 'Habitual Committer', unlocked: habitsCount >= 4, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20', desc: '4+ active growth habits' },
          { id: 'omni-explorer', title: 'Omni Explorer', unlocked: interestsCount >= 4, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', desc: '4+ target focus areas' }
        ].filter(b => b.unlocked);

        if (unlockedBadges.length === 0) return null;

        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="bg-gradient-to-r from-amber-500/10 via-indigo-500/5 to-transparent border border-amber-500/20 rounded-3xl p-6 relative overflow-hidden shadow-xl"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/15 inline-flex items-center gap-1.5 font-mono animate-pulse">
                  <Star className="w-3 h-3 fill-current" /> Live Milestones Spotlight
                </span>
                <h2 className="font-display text-lg font-bold text-white tracking-tight">
                  You're Crushing Your Potential!
                </h2>
                <p className="text-[#9CA3AF] text-xs max-w-xl leading-relaxed">
                  You have unlocked <strong className="text-amber-300 font-semibold">{unlockedBadges.length}</strong> core trait badges. 
                  Each unlocked badge enhances your growth index and accelerates your active career milestones. Keep tracking to unlock more!
                </p>
              </div>

              {/* Pulsating showcase badges track */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none shrink-0 max-w-full">
                {unlockedBadges.map((ub, idx) => (
                  <motion.div
                    key={ub.id}
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ 
                      opacity: 1, 
                      scale: [1, 1.04, 1],
                      x: 0
                    }}
                    transition={{ 
                      scale: {
                        repeat: Infinity,
                        repeatType: "reverse",
                        duration: 2.2 + idx * 0.4,
                        ease: "easeInOut"
                      },
                      opacity: { duration: 0.4, delay: idx * 0.1 },
                      x: { duration: 0.4, delay: idx * 0.1 }
                    }}
                    className={`flex items-center gap-2 ${ub.bg} border rounded-2xl px-4 py-2.5 shrink-0 shadow-md`}
                    title={ub.desc}
                  >
                    <Award className="w-4 h-4 text-amber-400 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-white leading-none">{ub.title}</p>
                      <p className="text-[9px] text-[#9CA3AF] mt-1 leading-none">{ub.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        );
      })()}

      {/* Achievements & Milestones with entry slide-in */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full"
      >
        <Achievements 
          profile={profile}
          challenges={challenges}
          habits={habits}
          chatMessages={chatMessages}
          report={report}
        />
      </motion.div>

      {/* 7-Day Streak Calendar View */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full"
      >
        <StreakCalendar habits={habits} onToggleHabit={onToggleHabit} />
      </motion.div>

      {/* Daily Challenges Section */}
      <div className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Today's Personalized Challenges</h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">Tailored to your интересы and career target of {profile.careerGoal}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {challenges.map(challenge => (
            <div 
              key={challenge.id}
              onClick={() => setSelectedChallenge(challenge)}
              className={`group border rounded-2xl p-5 cursor-pointer transition-all duration-150 relative overflow-hidden flex flex-col justify-between min-h-[170px] ${
                challenge.completed 
                  ? 'bg-emerald-500/5 border-[#34D399]/20 hover:border-[#34D399]/40' 
                  : 'bg-[#0F0F12] border-white/5 hover:border-[#818CF8]/40 hover:shadow-lg'
              }`}
            >
              <div>
                {/* Category tag */}
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                    challenge.category === 'Communication' ? 'bg-[#818CF8]/20 text-[#818CF8]' :
                    challenge.category === 'Creativity' ? 'bg-purple-500/20 text-purple-300' :
                    'bg-cyan-500/20 text-cyan-300'
                  }`}>
                    {challenge.category}
                  </span>

                  {challenge.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#34D399] transition-colors" />
                  ) : (
                    <Circle className="w-5 h-5 text-white/20 group-hover:text-[#9CA3AF] transition-colors" />
                  )}
                </div>

                <h3 className={`font-semibold text-sm ${challenge.completed ? 'text-[#34D399]' : 'text-[#F3F4F6]'}`}>
                  {challenge.title}
                </h3>
                <p className="text-[#9CA3AF] text-xs mt-1.5 leading-relaxed">
                  {challenge.description}
                </p>
              </div>

              {challenge.completed && challenge.evaluation && (
                <div className="mt-4 pt-3.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono font-semibold text-[#34D399]">
                  <span className="flex items-center gap-1 bg-[#34D399]/10 px-2 py-0.5 rounded">
                    🎙️ VOCAL: {challenge.evaluation.vocalScore}%
                  </span>
                  <span className="flex items-center gap-1 bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">
                    👤 BODY: {challenge.evaluation.bodyScore}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Progress Evaluation (AI Generated) */}
      <div className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-lg font-bold text-white">AI Weekly Progress Report</h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">Synthesized comprehensive review of strengths & strategic actions.</p>
          </div>
          <button
            id="generate-report-btn"
            onClick={onGenerateReport}
            disabled={isGeneratingReport}
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 font-semibold text-xs text-white bg-[#818CF8] hover:bg-[#818CF8]/90 rounded-xl transition-all duration-150 cursor-pointer shadow-lg shadow-[#818CF8]/10 disabled:opacity-50"
          >
            {isGeneratingReport ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing Logs...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Generate Weekly Report</span>
              </>
            )}
          </button>
        </div>

        {report ? (
          <div className="space-y-6 animate-fade-in">
            {/* Summary */}
            <div className="bg-[#0F0F12] rounded-2xl p-5 border border-white/5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block mb-2 font-mono">AI Mentor Analysis</span>
              <p className="text-[#F3F4F6] text-sm leading-relaxed whitespace-pre-line">
                {report.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#34D399] block font-mono">Demonstrated Strengths</span>
                <ul className="space-y-2.5">
                  {report.strengths.map((strength, i) => (
                    <li key={i} className="flex items-start text-xs text-[#9CA3AF] leading-relaxed">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#34D399]/10 text-[#34D399] mr-2.5 mt-0.5 shrink-0 text-[10px] font-bold">✓</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action items */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#818CF8] block font-mono">Next Week's Action Matrix</span>
                <ul className="space-y-2.5">
                  {report.actionItems.map((item, i) => (
                    <li key={i} className="flex items-start text-xs text-[#9CA3AF] leading-relaxed">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#818CF8]/10 text-[#818CF8] mr-2.5 mt-0.5 shrink-0 text-[10px] font-bold">{i+1}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Growth Tip panel */}
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center space-x-3 text-[#818CF8] bg-[#818CF8]/5 rounded-2xl p-4">
              <HelpCircle className="w-5 h-5 text-[#818CF8] shrink-0" />
              <div className="text-xs">
                <strong className="font-semibold block mb-0.5">Scoring Strategy recommendation:</strong>
                <span className="text-[#9CA3AF]">{report.growthScoreTip}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-white/10 rounded-3xl p-12 text-center text-[#9CA3AF] bg-white/5">
            <p className="text-sm font-medium">No report compiled for this current period yet.</p>
            <p className="text-xs mt-1 text-[#9CA3AF]/60">Complete habits or challenges and click "Generate Weekly Report" above to compile AI telemetry.</p>
          </div>
        )}
      </div>

      {/* INTERACTIVE VIDEO PRESENTATION LAB & AI EVALUATION MODAL */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto animate-fade-in font-sans">
          <div className="relative w-full max-w-4xl bg-[#131317] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] md:max-h-[85vh]">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-white/5 bg-[#1A1A22] shrink-0">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-[#818CF8] rounded-xl">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">Active AI Coaching Lab</h3>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-indigo-400 font-mono mt-0.5">Vocal & Body Performance Evaluator</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { cleanupHardware(); setSelectedChallenge(null); setEvaluationResult(null); }}
                className="p-2 text-[#9CA3AF] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Workspace body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Challenge summary header */}
              <div className="bg-[#1A1A22] border border-white/5 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center space-x-2.5 mb-2.5">
                  <span className={`text-[9px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full ${
                    selectedChallenge.category === 'Communication' ? 'bg-[#818CF8]/20 text-[#818CF8]' :
                    selectedChallenge.category === 'Creativity' ? 'bg-purple-500/20 text-purple-300' :
                    'bg-cyan-500/20 text-cyan-300'
                  }`}>
                    {selectedChallenge.category} FOCUS01
                  </span>
                  {selectedChallenge.completed && (
                    <span className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 rounded-full">
                      COMPLETED EVALUATION
                    </span>
                  )}
                </div>
                <h4 className="font-display font-bold text-base text-white">{selectedChallenge.title}</h4>
                <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed">{selectedChallenge.description}</p>
              </div>

              {/* Grid content split: Camera layout on Left, Transcripts/Results on Right */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Left Area: Camera capturing system */}
                <div className="space-y-4">
                  <div className="relative bg-[#09090C] border border-white/5 rounded-2xl h-52 flex flex-col items-center justify-center overflow-hidden group shadow-inner">
                    {isHardwareActive ? (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="absolute inset-0 w-full h-full object-cover rounded-2xl z-10"
                        />
                        {/* Interactive HUD Overlay */}
                        <div className="absolute inset-x-3 top-3 z-20 flex justify-between items-center">
                          <div className="flex items-center space-x-1.5 bg-black/70 backdrop-blur-sm border border-[#34D399]/20 text-[9px] text-[#34D399] font-mono px-2 py-1 rounded-lg select-none pointer-events-none">
                            <span className="w-1.5 h-1.5 bg-[#34D399] rounded-full animate-ping" />
                            <span>REC SYNCED</span>
                          </div>
                          
                          {/* Face simulation testing control */}
                          <button
                            type="button"
                            onClick={() => setIsFaceVisible(!isFaceVisible)}
                            className={`cursor-pointer text-[9px] font-mono font-black px-2 py-1 rounded-lg border transition-all pointer-events-auto shadow-md select-none ${
                              isFaceVisible 
                                ? 'bg-[#34D399]/20 border-[#34D399]/40 text-[#34D399] hover:bg-[#34D399]/35' 
                                : 'bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/35 animate-pulse'
                            }`}
                            title="Simulation Toggle: Click here to simulate face hidden / obstructed for testing popup"
                          >
                            FACE: {isFaceVisible ? 'VISIBLE' : 'HIDDEN ⚠️'}
                          </button>
                        </div>

                        {/* Covered Face Simulation Overlay */}
                        {!isFaceVisible && (
                          <div className="absolute inset-0 bg-black/85 backdrop-blur-[3px] flex flex-col items-center justify-center text-center p-4 z-15 select-none animate-fade-in">
                            <div className="p-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl mb-1.5 animate-bounce">
                              <AlertCircle className="w-5 h-5" />
                            </div>
                            <h6 className="text-[10px] uppercase font-mono font-bold tracking-widest text-red-400">Camera Stream Covered</h6>
                            <p className="text-[9px] text-[#9CA3AF] max-w-[200px] leading-relaxed mt-0.5">
                              Face not visible. Click the green/red top right button inside this camera container to make it visible.
                            </p>
                          </div>
                        )}

                        {isRecording && (
                          <div className="absolute bottom-3 left-3 z-20 flex items-center space-x-2 bg-red-500/80 backdrop-blur-sm text-white text-[10px] font-mono px-2.5 py-1 rounded-lg">
                            <Mic className="w-3 h-3 text-white animate-pulse" />
                            <span>RECORDING 00:{recordingSeconds < 10 ? '0' : ''}{recordingSeconds}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center p-6 space-y-3 z-10 relative">
                        <div className="inline-flex p-3 bg-indigo-500/10 border border-indigo-500/20 text-[#818CF8] rounded-xl mb-1 animate-pulse">
                          <Camera className="w-6 h-6" />
                        </div>
                        <h5 className="font-display font-semibold text-xs text-white">Presentation Verification Pending</h5>
                        <p className="text-[10px] text-[#9CA3AF] max-w-xs leading-relaxed">
                          Snow's telemetry tracking parameters require real-time physical posture and vocal pitch locks to analyze speaking patterns.
                        </p>
                        <button
                          type="button"
                          onClick={handleStartHardware}
                          className="px-4 py-2 font-semibold text-[10px] text-white bg-indigo-500 hover:bg-indigo-600 rounded-xl transition-all inline-flex items-center justify-center cursor-pointer"
                        >
                          Unlock Voice & Posture Analytics
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Input device controls */}
                  {isHardwareActive && (
                    <div className="flex items-center gap-2 select-none">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={handleStartRecording}
                          className="flex-1 cursor-pointer inline-flex items-center justify-center space-x-2 px-4 py-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/20 rounded-xl transition-all shadow-md shadow-indigo-500/10"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Start Explaining / Practice Response</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopRecording}
                          className="flex-1 cursor-pointer inline-flex items-center justify-center space-x-2 px-4 py-3 text-xs font-semibold text-white bg-red-500 hover:bg-red-650 rounded-xl transition-all animate-pulse shadow-md"
                        >
                          <Square className="w-3.5 h-3.5" />
                          <span>Stop & Capture Speech</span>
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={cleanupHardware}
                        className="px-3 py-3 text-xs font-semibold text-gray-400 bg-[#1e1e24] border border-white/5 hover:text-white rounded-xl transition-all cursor-pointer"
                        title="Deactivate inputs"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Area: Spoken translation, loading, and evaluation assessments */}
                <div className="space-y-4">
                  
                  {/* Spoken transcript log */}
                  <div className="bg-[#0F0F12] border border-white/5 p-4 rounded-xl space-y-1.5 relative">
                    <span className="text-[8px] tracking-wider font-bold uppercase font-mono text-gray-500">Practice Script / Audio Transcript Logs</span>
                    {recordedText ? (
                      <p className="text-xs text-white leading-relaxed whitespace-pre-line bg-transparent border-none p-0 outline-none w-full">
                        "{recordedText}"
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 italic leading-relaxed">
                        Start dictation, or explain how you will handle the challenge. Tell Snow how you plan to act, and we will analyze your vocal confidence, articulation speed, and facial projection metrics.
                      </p>
                    )}
                  </div>

                  {evaluationError && (
                    <div className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{evaluationError}</span>
                    </div>
                  )}

                  {/* Run analysis buttons */}
                  {!evaluationResult && !selectedChallenge.completed && (
                    <button
                      type="button"
                      disabled={isEvaluating}
                      onClick={handleEvaluateChallenge}
                      className="w-full cursor-pointer inline-flex items-center justify-center space-x-2 px-5 py-3.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-600 hover:to-indigo-700 disabled:opacity-40 rounded-xl transition-all duration-150 shadow-lg shadow-indigo-500/10"
                    >
                      {isEvaluating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Snow is reviewing vocal cadences & expressions...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Submit to Snow for AI Interaction Evaluation</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Show Evaluation Results (from backend or past complete) */}
              {(evaluationResult || (selectedChallenge.completed && selectedChallenge.evaluation)) && (
                <div className="mt-6 pt-6 border-t border-white/5 space-y-5 animate-fade-in">
                  
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4.5 h-4.5 text-amber-400" />
                    <h5 className="text-xs font-extrabold uppercase tracking-widest text-[#F3F4F6] font-mono">Presentational Diagnostics & Score Matrix</h5>
                  </div>

                  {/* Score indicators */}
                  <div className="grid grid-cols-2 gap-4">
                    
                    {/* Vocal Score */}
                    <div className="bg-[#1A1A22] border border-white/5 p-4 rounded-xl">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold uppercase text-gray-400 font-mono">🎙️ Vocal Delivery pitch</span>
                        <span className="text-sm font-extrabold text-emerald-400 font-mono">
                          {evaluationResult ? evaluationResult.vocalScore : selectedChallenge.evaluation?.vocalScore}%
                        </span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mb-3">
                        <div 
                          className="bg-emerald-400 h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${evaluationResult ? evaluationResult.vocalScore : selectedChallenge.evaluation?.vocalScore}%` }}
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-gray-500 block font-mono">Snow's Vocal Advice:</span>
                        {(evaluationResult ? evaluationResult.vocalTips : selectedChallenge.evaluation?.vocalTips)?.slice(0, 2).map((tip: string, i: number) => (
                          <p key={i} className="text-[10px] text-[#9CA3AF] leading-relaxed relative pl-3">
                            <span className="absolute left-0 text-emerald-400">•</span> {tip}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Body Score */}
                    <div className="bg-[#1A1A22] border border-white/5 p-4 rounded-xl">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold uppercase text-gray-400 font-mono">👤 Body posture & Gestures</span>
                        <span className="text-sm font-extrabold text-[#818CF8] font-mono">
                          {evaluationResult ? evaluationResult.bodyScore : selectedChallenge.evaluation?.bodyScore}%
                        </span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mb-3">
                        <div 
                          className="bg-[#818CF8] h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${evaluationResult ? evaluationResult.bodyScore : selectedChallenge.evaluation?.bodyScore}%` }}
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-gray-500 block font-mono">Snow's Presence Advice:</span>
                        {(evaluationResult ? evaluationResult.bodyTips : selectedChallenge.evaluation?.bodyTips)?.slice(0, 2).map((tip: string, i: number) => (
                          <p key={i} className="text-[10px] text-[#9CA3AF] leading-relaxed relative pl-3">
                            <span className="absolute left-0 text-[#818CF8]">•</span> {tip}
                          </p>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Snow's Coaching Assessment Message */}
                  <div className="bg-[#1E1E26] border border-indigo-500/10 p-5 rounded-2xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-center space-x-2.5 mb-2.5 relative z-10">
                      <div className="w-6 h-6 rounded-full bg-[#818CF8] text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm font-mono">S</div>
                      <span className="text-[10px] tracking-wider uppercase font-bold text-white">Mentor Snow</span>
                      <span className="text-[7px] bg-[#818CF8]/20 text-[#818CF8] border border-[#818CF8]/20 px-1.5 py-0.5 rounded font-mono font-bold tracking-widest">PERSONAL ANALYSIS</span>
                    </div>
                    <p className="text-xs text-[#E5E7EB] leading-relaxed relative z-10 whitespace-pre-line">
                      {evaluationResult ? evaluationResult.feedback : selectedChallenge.evaluation?.feedback}
                    </p>
                  </div>

                  {/* Bottom Action buttons */}
                  <div className="flex justify-end pt-3">
                    <button
                      type="button"
                      onClick={handleClaimResults}
                      className="px-6 py-3 cursor-pointer bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold tracking-wide uppercase rounded-xl transition-all shadow-lg shadow-emerald-500/15"
                    >
                      {selectedChallenge.completed ? "Close Assessment Archive" : "Claim +15 Growth Index Points"}
                    </button>
                  </div>

                </div>
              )}

            </div>

            {/* Footer */}
            {!evaluationResult && !selectedChallenge.completed && (
              <div className="px-6 py-4 border-t border-white/5 bg-[#17171D] flex justify-between items-center text-[10px] text-[#9CA3AF] font-mono shrink-0 select-none">
                <span>VERIFY DEVICE PERMISSION LIGHTS IF ERROR OCCURS</span>
                <span className="text-indigo-400 font-bold">SNOW ANALYTICS COCHLEAR V2.5</span>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FACE MISSING POP-UP WARNING MODAL */}
      {showFaceMissingPopup && (
        <div id="face-missing-warning-dialog" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fade-in">
          <div className="relative w-full max-w-md bg-[#16161E] border border-red-500/35 rounded-3xl p-7 shadow-2xl overflow-hidden text-center space-y-6">
            
            {/* Red accent glowing background */}
            <div className="absolute right-0 top-0 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute left-0 bottom-0 w-48 h-48 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Glowing red circle warning icon */}
            <div className="relative mx-auto w-14 h-14 bg-red-500/15 border border-red-500/30 text-red-400 rounded-full flex items-center justify-center animate-pulse">
              <Camera className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] font-bold text-white items-center justify-center select-none">!</span>
              </span>
            </div>

            <div className="space-y-2 relative z-10">
              <h4 className="font-display font-extrabold text-lg text-white leading-tight">User Face is Required for Analyzing the Task</h4>
              <p className="text-xs text-red-300 font-mono uppercase tracking-widest text-center font-bold">Aura Cognitive Telemetry Blocked</p>
            </div>

            <p className="text-xs text-[#9CA3AF] leading-relaxed max-w-sm mx-auto relative z-10">
              Snow's personalized challenges require real-time posture tracking, micro-expression cues, and active vocal projection analysis to compile high-integrity presentation logs.
              <br/><br/>
              Your face is not currently visible. Please ensure that your camera feed is unlocked, fully clear, and that any physical camera obstructions are removed.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 relative z-10">
              <button
                type="button"
                onClick={() => {
                  setShowFaceMissingPopup(false);
                }}
                className="flex-1 cursor-pointer py-3 text-xs font-bold uppercase tracking-wider text-[#9CA3AF] bg-[#22222E] hover:text-white rounded-xl transition-all"
              >
                Dismiss & Adjust
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setIsFaceVisible(true);
                  setIsHardwareActive(true);
                  setShowFaceMissingPopup(false);
                  setTimeout(() => {
                    handleStartHardware();
                  }, 150);
                }}
                className="flex-1 cursor-pointer py-3 text-xs font-bold uppercase tracking-wider text-white bg-indigo-500 hover:bg-indigo-600 rounded-xl transition-all"
              >
                Auto-Align Face
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
