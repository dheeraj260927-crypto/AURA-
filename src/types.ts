export interface StudentProfile {
  name: string;
  age: number;
  grade: string;
  interests: string[];
  careerGoal: string;
}

export type ChallengeCategory = 'Communication' | 'Creativity' | 'Leadership';

export interface Challenge {
  id: string;
  title: string;
  category: ChallengeCategory;
  description: string;
  completed: boolean;
  date: string;
  evaluation?: {
    vocalScore: number;
    bodyScore: number;
    feedback: string;
    vocalTips: string[];
    bodyTips: string[];
  };
}

export interface Habit {
  id: string;
  name: string;
  completedToday: boolean;
  history: { [date: string]: boolean }; // date key "YYYY-MM-DD" -> true
  streak: number;
}

export interface GrowthScore {
  communication: number;
  creativity: number;
  leadership: number;
  consistency: number;
}

export interface ChatMessage {
  id: string;
  role: 'student' | 'mentor';
  content: string;
  timestamp: string;
}

export interface WeeklyReport {
  summary: string;
  strengths: string[];
  actionItems: string[];
  growthScoreTip: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'achievement' | 'permission';
  category?: 'achievement' | 'challenge' | 'system' | 'streak' | 'general';
  timestamp: string;
  read: boolean;
}

