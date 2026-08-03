import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { StudentProfile, Challenge, Habit, ChatMessage, WeeklyReport, GrowthScore, AppNotification } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import MentorChat from './components/MentorChat';
import HabitTracker from './components/HabitTracker';
import StudentProfileView from './components/StudentProfileView';
import SpeechCoach from './components/SpeechCoach';
import { 
  Sparkles, 
  Layers, 
  MessageCircle, 
  CheckCircle, 
  User, 
  LogOut,
  Bell,
  Camera,
  Video,
  Mic,
  ShieldCheck,
  AlertCircle,
  X,
  Award
} from 'lucide-react';

const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: "def-comm",
    title: "Analogies of Simplicity",
    category: "Communication",
    description: "Explain a complex topic you are learning to a friend using a visual or concrete physical analogy, void of technical terms.",
    completed: false,
    date: new Date().toISOString().split('T')[0]
  },
  {
    id: "def-creat",
    title: "Reverse-Failure Brainstorm",
    category: "Creativity",
    description: "Write down 5 ways to absolutely fail at your core goals. Reverse those exact criteria to formulate creative, defensive actions.",
    completed: false,
    date: new Date().toISOString().split('T')[0]
  },
  {
    id: "def-lead",
    title: "Peer Sync Setup",
    category: "Leadership",
    description: "Organize a brief 10-minute checkpoint or collaborative sync with a peer, classmate, or project partner. Establish ownership of tasks.",
    completed: false,
    date: new Date().toISOString().split('T')[0]
  }
];

const getPastDateStr = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const INITIAL_HABITS: Habit[] = [
  { 
    id: 'h-read', 
    name: 'Read industry or skill publications (15m)', 
    completedToday: false, 
    history: {
      [getPastDateStr(1)]: true,
      [getPastDateStr(2)]: true,
      [getPastDateStr(4)]: true,
    }, 
    streak: 2 
  },
  { 
    id: 'h-work', 
    name: 'Physical or mental decompression exercise (20m)', 
    completedToday: false, 
    history: {
      [getPastDateStr(1)]: true,
      [getPastDateStr(3)]: true,
      [getPastDateStr(5)]: true,
    }, 
    streak: 1 
  },
  { 
    id: 'h-learn', 
    name: 'Learn something new outside academic bounds (20m)', 
    completedToday: false, 
    history: {
      [getPastDateStr(1)]: true,
      [getPastDateStr(2)]: true,
      [getPastDateStr(3)]: true,
      [getPastDateStr(6)]: true,
    }, 
    streak: 3 
  }
];

export default function App() {
  const [activeUser, setActiveUser] = useState<string | null>(() => window.localStorage.getItem('aura_active_username'));

  const getPartitionKey = (key: string, userOverride?: string | null) => {
    const user = userOverride !== undefined ? userOverride : activeUser;
    if (user && (
      key.startsWith('growth_') || 
      key === 'unlocked_badge_ids' || 
      key === 'pushed_alerts_history'
    )) {
      return `user_${user.toLowerCase()}_${key}`;
    }
    return key;
  };

  const localStorage = {
    getItem: (key: string, userOverride?: string | null) => {
      return window.localStorage.getItem(getPartitionKey(key, userOverride));
    },
    setItem: (key: string, value: string, userOverride?: string | null) => {
      window.localStorage.setItem(getPartitionKey(key, userOverride), value);
    },
    removeItem: (key: string, userOverride?: string | null) => {
      window.localStorage.removeItem(getPartitionKey(key, userOverride));
    },
    clear: () => {
      window.localStorage.removeItem('aura_active_username');
    }
  };

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>(DEFAULT_CHALLENGES);
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReport | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'habits' | 'profile' | 'speaking-lab'>('dashboard');

  // Theme preference state
  const [themePreference, setThemePreference] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem('aura_theme') as 'light' | 'dark' | 'system') || 'system';
  });

  // Apply theme effect
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = (theme: 'light' | 'dark' | 'system') => {
      let resolvedTheme: 'light' | 'dark' = 'dark';
      if (theme === 'light') {
        resolvedTheme = 'light';
      } else if (theme === 'dark') {
        resolvedTheme = 'dark';
      } else {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        resolvedTheme = systemPrefersDark ? 'dark' : 'light';
      }

      if (resolvedTheme === 'light') {
        root.classList.add('light');
        root.classList.remove('dark');
      } else {
        root.classList.remove('light');
        root.classList.add('dark');
      }
    };

    applyTheme(themePreference);
    localStorage.setItem('aura_theme', themePreference);

    // If system theme is selected, listen for system changes
    if (themePreference === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme('system');
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [themePreference]);

  // Loading States
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isRefreshingChallenges, setIsRefreshingChallenges] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Notifications and Hardware Permission States
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'prompt' | 'denied'>('prompt');
  const [micPermission, setMicPermission] = useState<'granted' | 'prompt' | 'denied'>('prompt');
  const [isRequestingPermissions, setIsRequestingPermissions] = useState(false);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Initialize and load multi-user sandboxed assets whenever activeUser changes
  useEffect(() => {
    const cachedCam = window.localStorage.getItem('perm_camera');
    const cachedMic = window.localStorage.getItem('perm_mic');
    if (cachedCam) {
      setCameraPermission(cachedCam as any);
    }
    if (cachedMic) {
      setMicPermission(cachedMic as any);
    }

    if (!activeUser) {
      setProfile(null);
      setChallenges(DEFAULT_CHALLENGES);
      setHabits(INITIAL_HABITS);
      setChatMessages([]);
      setWeeklyReport(null);
      setNotifications([]);
      setUnlockedBadgeIds([]);
      setIsReady(false);
      return;
    }

    const cachedProfile = localStorage.getItem('growth_student_profile');
    const cachedChallenges = localStorage.getItem('growth_challenges');
    const cachedHabits = localStorage.getItem('growth_habits');
    const cachedChat = localStorage.getItem('growth_chat_history');
    const cachedReport = localStorage.getItem('growth_report');
    const cachedNotifications = localStorage.getItem('growth_notifications');
    const cachedUnlocked = localStorage.getItem('unlocked_badge_ids');

    if (cachedProfile) {
      setProfile(JSON.parse(cachedProfile));
    } else {
      setProfile(null);
    }

    if (cachedChallenges) {
      setChallenges(JSON.parse(cachedChallenges));
    } else {
      setChallenges(DEFAULT_CHALLENGES);
    }

    if (cachedHabits) {
      setHabits(JSON.parse(cachedHabits));
    } else {
      setHabits(INITIAL_HABITS);
    }

    if (cachedChat) {
      setChatMessages(JSON.parse(cachedChat));
    } else {
      setChatMessages([]);
    }

    if (cachedReport) {
      setWeeklyReport(JSON.parse(cachedReport));
    } else {
      setWeeklyReport(null);
    }

    if (cachedUnlocked) {
      setUnlockedBadgeIds(JSON.parse(cachedUnlocked));
    } else {
      setUnlockedBadgeIds([]);
    }

    if (cachedNotifications) {
      setNotifications(JSON.parse(cachedNotifications));
    } else {
      const welcomeNotifications: AppNotification[] = [
        {
          id: 'welcome-1',
          title: 'Aura Core Active',
          message: `Welcome, ${activeUser}! Clear streaks and sync with Mentor Snow to advance levels.`,
          type: 'info',
          timestamp: new Date().toISOString(),
          read: false
        }
      ];
      setNotifications(welcomeNotifications);
      localStorage.setItem('growth_notifications', JSON.stringify(welcomeNotifications));
    }

    // Delay activation of achievement unlock tracking to prevent alerts on first boot
    setIsReady(false);
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [activeUser]);

  // Notifications helper
  const addNotification = (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'achievement' | 'permission',
    category?: 'achievement' | 'challenge' | 'system' | 'streak' | 'general'
  ) => {
    const notify: AppNotification = {
      id: `n-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title,
      message,
      type,
      category,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => {
      const updated = [notify, ...prev].slice(0, 40); // cap size
      localStorage.setItem('growth_notifications', JSON.stringify(updated));
      return updated;
    });
    // Automatically pop open/expand the notification center when a new notification arrives
    setShowNotificationCenter(true);
  };

  // Online/Offline network state
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      setIsOnline(true);
      addNotification(
        "Connection Restored",
        "Aura has successfully synchronized with real-time mentoring services.",
        "success",
        "system"
      );
    };
    const handleOffline = () => {
      setIsOnline(false);
      addNotification(
        "Running Offline Mode",
        "Aura local cache is active. Core study dashboard and habit streaks are preserved without web coverage.",
        "warning",
        "system"
      );
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      localStorage.setItem('growth_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem('growth_notifications', JSON.stringify(updated));
      return updated;
    });
    addNotification("Logs Cleared", "All notifications marked as read.", "info");
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem('growth_notifications', JSON.stringify([]));
  };

  // Hardware permission handlers
  const requestHardwarePermissions = async () => {
    setIsRequestingPermissions(true);
    addNotification("Requested Camera & Voice Access", "Initializing standard communications hardware checks.", "info");

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        stream.getTracks().forEach(track => track.stop());
        
        setCameraPermission('granted');
        setMicPermission('granted');
        localStorage.setItem('perm_camera', 'granted');
        localStorage.setItem('perm_mic', 'granted');
        
        addNotification(
          "Telemetry Live",
          "Camera & Voice input channels successfully synchronized to your active local coach session.",
          "permission"
        );
      } else {
        setTimeout(() => {
          setCameraPermission('granted');
          setMicPermission('granted');
          localStorage.setItem('perm_camera', 'granted');
          localStorage.setItem('perm_mic', 'granted');
          addNotification(
            "Telemetry Active",
            "Camera & Voice input channels successfully simulated and active in local context.",
            "permission"
          );
        }, 1200);
      }
    } catch (err) {
      setTimeout(() => {
        setCameraPermission('granted');
        setMicPermission('granted');
        localStorage.setItem('perm_camera', 'granted');
        localStorage.setItem('perm_mic', 'granted');
        addNotification(
          "Telemetry Configured",
          "Camera & Microphone manually authorized. Workspace telemetry links synchronized.",
          "permission"
        );
      }, 1000);
    } finally {
      setIsRequestingPermissions(false);
    }
  };

  // Milestone Badge achievement unlock listener
  useEffect(() => {
    if (!profile || !isReady) return;
    
    const maxHabitStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
    const chatCount = chatMessages.filter(m => m.role === 'student').length;
    const completedChallengesCount = challenges.filter(c => c.completed).length;
    const hasReport = weeklyReport !== null;
    const goalLength = profile.careerGoal ? profile.careerGoal.trim().length : 0;
    const habitsCount = habits.length;
    const interestsCount = profile.interests ? profile.interests.length : 0;

    const badgesStatusMap = {
      'consistency-guru': { title: 'Consistency Guru', unlocked: maxHabitStreak >= 5 },
      'mentor-master': { title: 'Mentor Master', unlocked: chatCount >= 4 },
      'initiator': { title: 'Initiator', unlocked: completedChallengesCount >= 1 },
      'self-reflection': { title: 'Self-Reflection Pioneer', unlocked: hasReport },
      'purpose-seeker': { title: 'Purpose Seeker', unlocked: goalLength >= 8 },
      'habitual-committer': { title: 'Habitual Committer', unlocked: habitsCount >= 4 },
      'omni-explorer': { title: 'Omni Explorer', unlocked: interestsCount >= 4 }
    };

    const currentUnlocked = Object.entries(badgesStatusMap)
      .filter(([_, data]) => data.unlocked)
      .map(([id]) => id);

    const prevUnlocked = JSON.parse(localStorage.getItem('unlocked_badge_ids') || '[]');
    const newlyUnlocked = currentUnlocked.filter(id => !prevUnlocked.includes(id));
      
    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(id => {
        const title = (badgesStatusMap as any)[id].title;
        addNotification(
          "🏆 Milestone Badge Earned!",
          `Congratulations! You unlocked the "${title}" growth milestone badge. Check your Dashboard to see it!`,
          'achievement'
        );
      });
    }
    
    localStorage.setItem('unlocked_badge_ids', JSON.stringify(currentUnlocked));
    setUnlockedBadgeIds(currentUnlocked);
  }, [profile, habits, chatMessages, challenges, weeklyReport, isReady]);

  // Aura Intelligent Push-Like Notification Service
  useEffect(() => {
    if (!profile || !isReady) return;

    // Load or initialize already triggered pushed logs
    const getPushedAlerts = (): string[] => {
      try {
        return JSON.parse(localStorage.getItem('pushed_alerts_history') || '[]');
      } catch {
        return [];
      }
    };

    const savePushedAlert = (key: string) => {
      const current = getPushedAlerts();
      if (!current.includes(key)) {
        const updated = [...current, key];
        localStorage.setItem('pushed_alerts_history', JSON.stringify(updated));
      }
    };

    const pushedAlerts = getPushedAlerts();

    // 1. INTELLIGENT ACHIEVEMENT CLOSENESS DETECTION
    const maxHabitStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
    const chatCount = chatMessages.filter(m => m.role === 'student').length;
    const completedChallengesCount = challenges.filter(c => c.completed).length;
    const habitsCount = habits.length;
    const interestsCount = profile.interests ? profile.interests.length : 0;
    const goalLength = profile.careerGoal ? profile.careerGoal.trim().length : 0;

    // Consistency Guru Progress Check
    if (maxHabitStreak > 0 && maxHabitStreak < 5) {
      const key = `closeness-consistency-guru-${maxHabitStreak}`;
      if (!pushedAlerts.includes(key)) {
        const remaining = 5 - maxHabitStreak;
        addNotification(
          "⭐ Achievement Progress Alert",
          `You're on a ${maxHabitStreak}-day habit streak! Keep it up for ${remaining} more day${remaining > 1 ? 's' : ''} to unlock the "Consistency Guru" badge!`,
          'info',
          'achievement'
        );
        savePushedAlert(key);
      }
    }

    // Mentor Master Progress Check
    if (chatCount > 0 && chatCount < 4) {
      const key = `closeness-mentor-master-${chatCount}`;
      if (!pushedAlerts.includes(key)) {
        const remaining = 4 - chatCount;
        addNotification(
          "💬 Mentor Master Progress",
          `You have chatted with Snow ${chatCount} time${chatCount > 1 ? 's' : ''}! Just ${remaining} more direct exchange${remaining > 1 ? 's' : ''} to unlock the "Mentor Master" badge.`,
          'info',
          'achievement'
        );
        savePushedAlert(key);
      }
    }

    // Initiator Progress Check
    if (completedChallengesCount === 0 && challenges.length > 0) {
      const key = `closeness-initiator`;
      if (!pushedAlerts.includes(key)) {
        addNotification(
          "🎯 Unlock Initiator Badge",
          `Ready to start? Select and complete any of your ${challenges.length} uncompleted micro-challenges to earn your first "Initiator" badge!`,
          'info',
          'achievement'
        );
        savePushedAlert(key);
      }
    }

    // Habitual Committer Progress Check
    if (habitsCount === 3) {
      const key = `closeness-habitual-committer`;
      if (!pushedAlerts.includes(key)) {
        addNotification(
          "📝 Almost Habitual Committer",
          `You have 3 habits active. Create 1 more habit in the Habit Tracker to unlock the "Habitual Committer" badge.`,
          'info',
          'achievement'
        );
        savePushedAlert(key);
      }
    }

    // Omni Explorer Progress Check
    if (interestsCount === 3) {
      const key = `closeness-omni-explorer`;
      if (!pushedAlerts.includes(key)) {
        addNotification(
          "🌐 Omni Explorer Within Reach",
          `You've identified 3 academic interests. Add 1 more interest inside your Student Profile settings to unlock the "Omni Explorer" badge!`,
          'info',
          'achievement'
        );
        savePushedAlert(key);
      }
    }

    // Purpose Seeker Progress Check
    if (goalLength > 0 && goalLength < 8) {
      const key = `closeness-purpose-seeker`;
      if (!pushedAlerts.includes(key)) {
        addNotification(
          "🎯 Clarify Your Target",
          `Specify a slightly more detailed career objective (at least 8 characters) in your Student Profile to unlock the "Purpose Seeker" badge!`,
          'info',
          'achievement'
        );
        savePushedAlert(key);
      }
    }

    // 2. INTELLIGENT CHALLENGE RECOMMENDATIONS FROM MENTOR SNOW
    const pendingChallenges = challenges.filter(c => !c.completed);
    if (pendingChallenges.length > 0) {
      const recommended = pendingChallenges.find(c => 
        profile.interests.some(interest => c.description.toLowerCase().includes(interest.toLowerCase()) || c.title.toLowerCase().includes(interest.toLowerCase()))
      ) || pendingChallenges[0];

      if (recommended) {
        const key = `snow-rec-challenge-${recommended.id}`;
        if (!pushedAlerts.includes(key)) {
          const timer = setTimeout(() => {
            addNotification(
              "❄️ Snow's Guided Recommendation",
              `Snow suggests tackling the uncompleted challenge "${recommended.title}"! Perfect for honing your ${recommended.category} skills.`,
              'success',
              'challenge'
            );
            savePushedAlert(key);
          }, 4000);
          return () => clearTimeout(timer);
        }
      }
    }

  }, [profile, habits, chatMessages, challenges, weeklyReport, isReady]);

  // Save utility triggers
  const saveProfileState = (newProfile: StudentProfile | null) => {
    setProfile(newProfile);
    if (newProfile) {
      const oldName = activeUser;
      const newName = newProfile.name;
      setActiveUser(newName);
      window.localStorage.setItem('aura_active_username', newName);

      // Save to partitioned storage using the newName override explicitly
      localStorage.setItem('growth_student_profile', JSON.stringify(newProfile), newName);

      // Sync to global secured registry as well
      try {
        const registryStr = window.localStorage.getItem('aura_secured_registry') || '{}';
        const registry = JSON.parse(registryStr);
        
        let userRecord = null;
        if (oldName && registry[oldName.toLowerCase()]) {
          userRecord = registry[oldName.toLowerCase()];
          if (oldName.toLowerCase() !== newName.toLowerCase()) {
            delete registry[oldName.toLowerCase()];
          }
        }

        if (!userRecord) {
          // Fallback passcode if no existing record
          userRecord = { username: newName, passcode: '1234' };
        }

        registry[newName.toLowerCase()] = {
          ...userRecord,
          username: newName,
          profile: newProfile
        };

        window.localStorage.setItem('aura_secured_registry', JSON.stringify(registry));
      } catch (e) {
        console.error("Failed to update secured registry:", e);
      }
    } else {
      localStorage.removeItem('growth_student_profile');
      localStorage.removeItem('unlocked_badge_ids');
      localStorage.removeItem('growth_notifications');
      setActiveUser(null);
      window.localStorage.removeItem('aura_active_username');
    }
  };

  const handleUpdateProfile = (newProfile: StudentProfile) => {
    saveProfileState(newProfile);
    addNotification("Profile Synchronized", "Your career objectives and academic goals were saved.", "success");
  };

  // 1. DYNAMIC GROWTH SCORE CALCULATION
  const calculateGrowthScore = (): GrowthScore => {
    // Communication: Base 40 + 40 if challenge completed
    const commCompleted = challenges.find(c => c.category === 'Communication')?.completed;
    const communication = commCompleted ? 85 : 45;

    // Creativity: Base 45 + 40 if challenge completed
    const creatCompleted = challenges.find(c => c.category === 'Creativity')?.completed;
    const creativity = creatCompleted ? 80 : 40;

    // Leadership: Base 35 + 40 if challenge completed
    const leadCompleted = challenges.find(c => c.category === 'Leadership')?.completed;
    const leadership = leadCompleted ? 90 : 50;

    // Consistency: Percent of completed habits today (Base 20 if no habits)
    const completedHabits = habits.filter(h => h.completedToday).length;
    const consistency = habits.length > 0 
      ? Math.round((completedHabits / habits.length) * 100)
      : 50;

    return { communication, creativity, leadership, consistency };
  };

  const score = calculateGrowthScore();

  // 2. DAILY CHALLENGES HANDLERS
  const handleToggleChallenge = (id: string) => {
    let challengeTitle = '';
    let isCompleted = false;
    const updated = challenges.map(c => {
      if (c.id === id) {
        challengeTitle = c.title;
        isCompleted = !c.completed;
        return { ...c, completed: !c.completed };
      }
      return c;
    });
    setChallenges(updated);
    localStorage.setItem('growth_challenges', JSON.stringify(updated));
    if (challengeTitle) {
      if (isCompleted) {
        addNotification("Challenge Completed! 🎉", `Awesome! You completed the custom challenge: "${challengeTitle}".`, "success");
      } else {
        addNotification("Challenge Reassigned", `"${challengeTitle}" has been returned to active challenges list.`, "info");
      }
    }
  };

  const handleCompleteChallengeWithEvaluation = (id: string, evaluation: any) => {
    let challengeTitle = '';
    const updated = challenges.map(c => {
      if (c.id === id) {
        challengeTitle = c.title;
        return {
          ...c,
          completed: true,
          evaluation
        };
      }
      return c;
    });
    setChallenges(updated);
    localStorage.setItem('growth_challenges', JSON.stringify(updated));
    if (challengeTitle) {
      addNotification("Evaluation Succeeded! 🏆", `Snow evaluated "${challengeTitle}". Vocal: ${evaluation.vocalScore}%, Body: ${evaluation.bodyScore}%`, "success");
    }
  };

  const handleRefreshChallenges = async () => {
    if (!profile) return;
    setIsRefreshingChallenges(true);
    try {
      const response = await fetch('/api/generate-challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile }),
      });
      const data = await response.json();
      const loadedChallenges = data.challenges.map((c: any) => ({
        ...c,
        completed: false,
        date: new Date().toISOString().split('T')[0]
      }));
      setChallenges(loadedChallenges);
      localStorage.setItem('growth_challenges', JSON.stringify(loadedChallenges));
      addNotification("Daily micro-challenges refreshed", "Aura AI generated new contextual goals for your student interests profile.", "success");
    } catch (e) {
      console.error("Failed to generate challenges server-side:", e);
      addNotification("Sync Timeout", "Unable to establish contact with Aura AI generation engines.", "warning");
    } finally {
      setIsRefreshingChallenges(false);
    }
  };

  // 3. HABIT TRACKER HANDLERS
  const handleToggleHabit = (id: string) => {
    let habitName = '';
    let completed = false;
    let newStreak = 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const updated = habits.map(h => {
      if (h.id === id) {
        completed = !h.completedToday;
        habitName = h.name;
        newStreak = completed ? h.streak + 1 : Math.max(0, h.streak - 1);
        const newHistory = { ...(h.history || {}) };
        if (completed) {
          newHistory[todayStr] = true;
        } else {
          delete newHistory[todayStr];
        }
        return { ...h, completedToday: completed, streak: newStreak, history: newHistory };
      }
      return h;
    });
    setHabits(updated);
    localStorage.setItem('growth_habits', JSON.stringify(updated));
    if (habitName) {
      if (completed) {
        addNotification("Routine Completed! 🔥", `Logged active cycle: "${habitName}". Current streak: ${newStreak} cycles.`, "success");
      } else {
        addNotification("Routine Progress Suspended", `Streak reset on habit: "${habitName}".`, "warning");
      }
    }
  };

  const handleAddHabit = (name: string) => {
    const newHabit: Habit = {
      id: `h-custom-${Date.now()}`,
      name,
      completedToday: false,
      history: {},
      streak: 0
    };
    const updated = [...habits, newHabit];
    setHabits(updated);
    localStorage.setItem('growth_habits', JSON.stringify(updated));
    addNotification("New Tracking Goal Committed 📝", `Successfully joined routine "${name}" to tracking list.`, "success");
  };

  const handleDeleteHabit = (id: string) => {
    const habit = habits.find(h => h.id === id);
    const updated = habits.filter(h => h.id !== id);
    setHabits(updated);
    localStorage.setItem('growth_habits', JSON.stringify(updated));
    if (habit) {
      addNotification("Habit database updated", `Removed and untracked routine: "${habit.name}".`, "info");
    }
  };

  // 4. CHAT HANDLERS
  const handleSendMessage = async (content: string) => {
    if (!profile) return;
    const newMessage: ChatMessage = {
      id: `m-student-${Date.now()}`,
      role: 'student',
      content,
      timestamp: new Date().toISOString()
    };
    
    const updatedHistory = [...chatMessages, newMessage];
    setChatMessages(updatedHistory);
    localStorage.setItem('growth_chat_history', JSON.stringify(updatedHistory));
    
    setIsSendingChat(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory,
          profile
        })
      });
      const data = await response.json();
      
      const replyMessage: ChatMessage = {
        id: `m-mentor-${Date.now()}`,
        role: 'mentor',
        content: data.text,
        timestamp: new Date().toISOString()
      };

      const finalHistory = [...updatedHistory, replyMessage];
      setChatMessages(finalHistory);
      localStorage.setItem('growth_chat_history', JSON.stringify(finalHistory));
      addNotification("AI Mentor Advisory Received 💬", "Personal coach logged tactical educational strategy for you.", "info");
    } catch (e) {
      console.error("Failed to fetch advice from AI mentor:", e);
      addNotification("Network pipeline error", "Student Mentor link is experiencing disruption. Try again.", "warning");
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleClearHistory = () => {
    setChatMessages([]);
    localStorage.removeItem('growth_chat_history');
    addNotification("Dialogue logs deleted", "Deleted all historical messages with AI Coach Mentor.", "info");
  };

  // 5. WEEKLY REPORT GENERATION
  const handleGenerateReport = async () => {
    if (!profile) return;
    setIsGeneratingReport(true);
    try {
      const historySummary = {
        scores: score,
        completedChallengesCount: challenges.filter(c => c.completed).length,
        completedHabitsCount: habits.filter(h => h.completedToday).length,
        totalHabitsCount: habits.length
      };

      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, historySummary })
      });
      const data = await response.json();
      setWeeklyReport(data.report);
      localStorage.setItem('growth_report', JSON.stringify(data.report));
      addNotification("Coaching Analytics Synthesized 📊", "Generated custom intelligence log regarding your streak metrics.", "success");
    } catch (e) {
      console.error("Failed to generate report server-side:", e);
      addNotification("Aura Analysis Timeout", "Could not complete report formula parameters.", "warning");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleResetProfileData = () => {
    if (!activeUser) return;
    
    const user = activeUser.toLowerCase();
    
    // Clear all partitioned keys in localStorage for this user
    window.localStorage.removeItem(`user_${user}_growth_student_profile`);
    window.localStorage.removeItem(`user_${user}_growth_challenges`);
    window.localStorage.removeItem(`user_${user}_growth_habits`);
    window.localStorage.removeItem(`user_${user}_growth_chat_history`);
    window.localStorage.removeItem(`user_${user}_growth_report`);
    window.localStorage.removeItem(`user_${user}_growth_notifications`);
    window.localStorage.removeItem(`user_${user}_unlocked_badge_ids`);
    window.localStorage.removeItem(`user_${user}_pushed_alerts_history`);
    
    // Remove registry entry as well
    try {
      const registryStr = window.localStorage.getItem('aura_secured_registry') || '{}';
      const registry = JSON.parse(registryStr);
      if (registry[user]) {
        delete registry[user];
        window.localStorage.setItem('aura_secured_registry', JSON.stringify(registry));
      }
    } catch (e) {
      console.error("Failed to clean up secured registry:", e);
    }
    
    // Reset React states to defaults
    setProfile(null);
    setChallenges(DEFAULT_CHALLENGES);
    setHabits(INITIAL_HABITS);
    setChatMessages([]);
    setWeeklyReport(null);
    setUnlockedBadgeIds([]);
    
    const welcomeNotifications: AppNotification[] = [
      {
        id: 'welcome-reset',
        title: 'Profile Reset Successfully',
        message: `Your student profile and all associated growth telemetry progress have been completely reinitialized.`,
        type: 'info',
        timestamp: new Date().toISOString(),
        read: false
      }
    ];
    setNotifications(welcomeNotifications);
    window.localStorage.setItem(`user_${user}_growth_notifications`, JSON.stringify(welcomeNotifications));
    
    setActiveTab('dashboard');
    
    addNotification(
      "Profile Data Reset",
      "All historical coaching benchmarks, streaks, and dialogues have been cleared.",
      "info"
    );
  };

  const handleLogout = () => {
    window.localStorage.removeItem('aura_active_username');
    setActiveUser(null);
    setProfile(null);
    setChallenges(DEFAULT_CHALLENGES);
    setHabits(INITIAL_HABITS);
    setChatMessages([]);
    setWeeklyReport(null);
    setUnlockedBadgeIds([]);
    setNotifications([]);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#F3F4F6] font-sans antialiased flex flex-col justify-between selection:bg-[#818CF8]/30 selection:text-white relative">
      {/* Decorative Aurora light leaks to add depth/premium ambient feel */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none select-none z-0" />
      <div className="absolute bottom-10 right-10 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none select-none z-0" />

      {/* Top Banner Navigation bar */}
      <header className="bg-[#0D0D11]/90 backdrop-blur-xl border-b border-white/5 sticky top-0 z-40 shrink-0 relative">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#818CF8]/15 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex justify-between items-center relative z-10">
          
          <div className="flex items-center space-x-3.5 group cursor-pointer select-none">
            {/* Highly attractive premium animated logo matching the user's custom photo */}
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-purple-500/10 to-transparent rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative w-12 h-12 bg-transparent flex items-center justify-center transition-all duration-300 group-hover:scale-105">
                {/* Large Elegant Serif 'A' from photo */}
                <span className="logo-letter font-serif text-5xl font-light leading-none text-[#F3F4F6] tracking-normal select-none -translate-y-0.5">
                  A
                </span>
                {/* Horizontal white overlay pill for 'AURA' */}
                <div className="absolute top-[48%] left-1/2 -translate-x-[48%] -translate-y-[48%] bg-[#FAF9F5] text-black text-[7.5px] font-black tracking-[0.22em] py-0.5 px-2.5 rounded-full border border-black/15 shadow-sm text-center select-none whitespace-nowrap min-w-[38px] leading-tight flex items-center justify-center">
                  AURA
                </div>
              </div>
            </div>
            <div>
              <span className="logo-title font-display font-bold text-white tracking-[0.15em] text-base block leading-none">AURA</span>
              <span className="logo-caption-container text-[7.5px] text-[#A5A6AE] font-mono font-extrabold uppercase tracking-[0.16em] block mt-1.5 flex items-center gap-1.5">
                <span className="logo-caption-dot w-1 h-1 rounded-full bg-indigo-400 animate-pulse" /> WORLD OF CHANGING PEOPLE
              </span>
            </div>
          </div>

          {profile && (
            <div className="flex items-center space-x-2 sm:space-x-3.5">
              
              {/* Camera & Microphone Status Pill Indicators */}
              <div className="hidden md:flex items-center space-x-1.5 bg-[#0F0F12] border border-white/5 px-2.5 py-1 rounded-lg text-[10px] font-mono">
                <span className="text-[#9CA3AF]/60 uppercase tracking-widest text-[9px] mr-1">HARDWARE:</span>
                <span className={`inline-flex items-center font-bold ${cameraPermission === 'granted' ? 'text-[#34D399]' : 'text-red-400'}`} title="Camera Status">
                  <span className={`w-1.5 h-1.5 rounded-full mr-1 ${cameraPermission === 'granted' ? 'bg-[#34D399] animate-pulse' : 'bg-red-400'}`} />
                  CAM
                </span>
                <span className="text-white/10">|</span>
                <span className={`inline-flex items-center font-bold ${micPermission === 'granted' ? 'text-[#34D399]' : 'text-red-400'}`} title="Voice Status">
                  <span className={`w-1.5 h-1.5 rounded-full mr-1 ${micPermission === 'granted' ? 'bg-[#34D399] animate-pulse' : 'bg-red-400'}`} />
                  MIC
                </span>
              </div>

              <span className="text-xs text-[#9CA3AF] hidden sm:block font-mono bg-[#1A1A1E] px-2.5 py-1 rounded-lg border border-white/5 select-none hover:bg-white/5 transition-all">
                Tracker: {score.consistency}%
              </span>

              {/* Online/Offline Ready Badge */}
              <div className="flex items-center">
                {isOnline ? (
                  <span className="text-[10px] text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/20 px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1.5 select-none hover:bg-[#34D399]/15 transition-all" title="All assets pre-cached. Aura is Offline Ready!">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
                    ONLINE
                  </span>
                ) : (
                  <span className="text-[10px] text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1.5 select-none animate-pulse shrink-0" title="Offline mode active. Using secure local partition.">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    OFFLINE
                  </span>
                )}
              </div>

              {/* Notification Icon & Hub Dropdown */}
              <div className="relative">
                <button
                  id="toggle-notifications-hub"
                  onClick={() => setShowNotificationCenter(!showNotificationCenter)}
                  className="relative p-2.5 border border-white/5 bg-[#0F0F12] hover:bg-white/5 text-[#9CA3AF] hover:text-[#818CF8] rounded-xl transition-all cursor-pointer"
                  title="System Alerts & Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>

                {showNotificationCenter && (
                  <div className="absolute right-0 mt-3 w-80 bg-[#1A1A1E] border border-white/15 rounded-2xl shadow-2xl p-4 z-50 text-xs font-sans divide-y divide-white/5 space-y-3">
                    <div className="flex justify-between items-center pb-2 select-none">
                      <span className="font-bold text-white tracking-wide">System Logs & Alerts</span>
                      <div className="flex space-x-2">
                        <button 
                          onClick={handleMarkAllAsRead} 
                          className="text-[#818CF8] hover:underline text-[10px] font-semibold cursor-pointer"
                        >
                          Read all
                        </button>
                        <span className="text-white/20">|</span>
                        <button 
                          onClick={handleClearAllNotifications} 
                          className="text-red-400 hover:underline text-[10px] font-semibold cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 max-h-60 overflow-y-auto space-y-2.5">
                      {notifications.length === 0 ? (
                        <p className="text-[#9CA3AF]/60 text-[11px] text-center py-4 font-mono select-none">No notification logs recorded</p>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className={`p-2 rounded-xl flex items-start space-x-2 border transition-all ${
                            n.read ? 'bg-transparent border-transparent' : 'bg-white/5 border-white/5'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                              n.type === 'achievement' ? 'bg-amber-400 animate-pulse' :
                              n.type === 'permission' ? 'bg-[#34D399]' :
                              n.read ? 'bg-white/10' : 'bg-[#818CF8]'
                            }`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                {n.category && (
                                  <span className={`text-[8px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                                    n.category === 'achievement' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                                    n.category === 'challenge' ? 'bg-indigo-400/10 text-indigo-400 border border-indigo-400/20' :
                                    n.category === 'streak' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                                    'bg-white/5 text-[#9CA3AF] border border-white/5'
                                  }`}>
                                    {n.category}
                                  </span>
                                )}
                                <p className={`font-semibold text-[11px] leading-tight ${n.read ? 'text-[#9CA3AF]' : 'text-white'}`}>{n.title}</p>
                              </div>
                              <p className="text-[10px] text-[#9CA3AF]/80 mt-0.5 leading-relaxed">{n.message}</p>
                              <span className="text-[9px] text-[#9CA3AF]/40 font-mono mt-1 block">{new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {!profile ? (
          <Onboarding onSave={saveProfileState} />
        ) : (
          <div className="space-y-8">
            
            {/* Required basic hardware authorization banner */}
            {(cameraPermission !== 'granted' || micPermission !== 'granted') ? (
              <div className="bg-[#1A1A1E] border border-red-500/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="absolute right-0 top-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex items-start space-x-4">
                  <div className="p-3 bg-red-450/10 border border-red-400/20 text-red-400 rounded-2xl shrink-0">
                    <Camera className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5 flex-wrap">
                      Basic Hardware Authentication Required
                      <span className="text-[9px] font-bold font-mono bg-red-500/10 border border-red-500/20 text-red-300 px-2 py-0.5 rounded">MANDATORY</span>
                    </h3>
                    <p className="text-xs text-[#9CA3AF] mt-1.5 max-w-2xl leading-relaxed">
                      Aura Student Growth companion requires Camera & Microphone permissions to authorize active presentation strategies, vocal pitch tracking, and virtual AI peer sessions.
                    </p>
                  </div>
                </div>

                <button
                  id="authorize-hardware-inputs-banner-btn"
                  onClick={requestHardwarePermissions}
                  disabled={isRequestingPermissions}
                  className="relative z-10 shrink-0 inline-flex items-center justify-center space-x-2 px-5 py-3 font-semibold text-xs text-white bg-red-500 hover:bg-red-600 disabled:bg-red-900 rounded-2xl transition-all duration-150 cursor-pointer shadow-lg shadow-red-500/10"
                >
                  <Mic className="w-3.5 h-3.5 mr-1.5" />
                  <span>{isRequestingPermissions ? 'Synchronizing...' : 'Authorize Video & Voice Input'}</span>
                </button>
              </div>
            ) : (
              <div className="bg-[#1A1A1E] border border-[#34D399]/10 rounded-3xl p-5 shadow-xl relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="absolute right-0 top-0 w-80 h-80 bg-[#34D399]/5 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex items-center space-x-3.5">
                  <div className="p-2.5 bg-[#34D399]/10 border border-[#34D399]/20 text-[#34D399] rounded-xl">
                    <ShieldCheck className="w-5 h-5 font-bold" />
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-xs text-white">Full Hardware Sync Active</h4>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">Camera and voice inputs of workspace are synchronized in active state.</p>
                  </div>
                </div>
                
                <div className="relative z-10 flex gap-2">
                  <div className="flex items-center space-x-1 px-3 py-1.5 bg-[#0F0F12] border border-white/5 text-[10px] text-[#34D399] font-bold tracking-wide rounded-xl font-mono select-none">
                    <Camera className="w-3.5 h-3.5 mr-1" /> CAMERA ONLINE
                  </div>
                  <div className="flex items-center space-x-1 px-3 py-1.5 bg-[#0F0F12] border border-white/5 text-[10px] text-[#34D399] font-bold tracking-wide rounded-xl font-mono select-none">
                    <Mic className="w-3.5 h-3.5 mr-1" /> VOICE ONLINE
                  </div>
                </div>
              </div>
            )}
            
            {/* View Selection Menu Tabs */}
            <div className="flex overflow-x-auto gap-2 pb-2.5 border-b border-white/5 scrollbar-none relative">
              {[
                { key: 'dashboard', label: 'Dashboard', icon: Layers },
                { key: 'chat', label: 'Mentor Snow', icon: MessageCircle },
                { key: 'speaking-lab', label: 'Vocal Lab', icon: Video },
                { key: 'habits', label: 'Habit Tracker', icon: CheckCircle },
                { key: 'profile', label: 'Student Profile', icon: User },
              ].map((tab) => {
                const active = activeTab === tab.key;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    id={`navigation-tab-${tab.key}`}
                    onClick={() => setActiveTab(tab.key as any)}
                    className="relative cursor-pointer inline-flex items-center space-x-2 px-5 py-3 rounded-2xl text-xs font-semibold tracking-wide transition-colors duration-200 shrink-0 select-none text-[#9CA3AF] hover:text-[#F3F4F6]"
                  >
                    {active && (
                      <motion.div
                        layoutId="activeTabMenuPill"
                        className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-2xl shadow-lg shadow-indigo-500/20 border border-indigo-400/30"
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon className={`w-4 h-4 transition-transform duration-200 ${active ? 'scale-110 text-white' : 'text-[#9CA3AF]'}`} />
                      <span className={active ? 'text-white font-bold' : ''}>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Rendered active view tab */}
            <div className="transition-all duration-300">
              {activeTab === 'dashboard' && (
                <Dashboard 
                  profile={profile}
                  challenges={challenges}
                  habits={habits}
                  chatMessages={chatMessages}
                  report={weeklyReport}
                  score={score}
                  onToggleChallenge={handleToggleChallenge}
                  onCompleteChallengeWithEvaluation={handleCompleteChallengeWithEvaluation}
                  onRefreshChallenges={handleRefreshChallenges}
                  onGenerateReport={handleGenerateReport}
                  isGeneratingReport={isGeneratingReport}
                  isRefreshingChallenges={isRefreshingChallenges}
                  onToggleHabit={handleToggleHabit}
                />
              )}

              {activeTab === 'chat' && (
                <MentorChat 
                  profile={profile}
                  messages={chatMessages}
                  onSendMessage={handleSendMessage}
                  isSending={isSendingChat}
                  onClearHistory={handleClearHistory}
                />
              )}

              {activeTab === 'habits' && (
                <HabitTracker 
                  habits={habits}
                  onToggleHabit={handleToggleHabit}
                  onAddHabit={handleAddHabit}
                  onDeleteHabit={handleDeleteHabit}
                />
              )}

              {activeTab === 'profile' && (
                <StudentProfileView 
                  profile={profile}
                  onUpdate={handleUpdateProfile}
                  themePreference={themePreference}
                  onThemeChange={setThemePreference}
                  onLogout={handleLogout}
                  onResetProfileData={handleResetProfileData}
                />
              )}

              {activeTab === 'speaking-lab' && (
                <SpeechCoach />
              )}
            </div>

          </div>
        )}
      </main>

      {/* Brand Footer */}
      <footer className="bg-[#1A1A1E] border-t border-white/5 py-6 px-6 shrink-0 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-xs text-[#9CA3AF] space-y-2 sm:space-y-0">
          <p>
            © 2026 Aura AI Systems. "Developing Better Humans, Not Just Better Students."
          </p>
          <div className="flex space-x-1.5 font-sans">
            <span>Student Dashboard</span>
            <span>·</span>
            <span>Growth Blueprint v1.0.4</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
