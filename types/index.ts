export interface Skill {
  id: string;
  name: string;
  category: 'academic' | 'creative' | 'technical' | 'language' | 'lifestyle';
  rarity: 'common' | 'uncommon' | 'rare';
  color: string;
}

export interface Student {
  id: string;
  name: string;
  major: string;
  year: number;
  avatar: string;
  bio: string;
  offeredSkills: Skill[];
  wantedSkills: Skill[];
  rating: number;
  totalSessions: number;
  credits: number;
  hoursTeaching: number;
  hoursLearning: number;
  achievements: Achievement[];
  joinedDate: string;
}

export interface Achievement {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockedAt?: string;
}

export interface Session {
  id: string;
  teacherId: string;
  studentId: string;
  skill: Skill;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  scheduledAt: string;
  duration: number;
  location: string;
  credits: number;
  rating?: number;
  review?: string;
  teacherConfirmed: boolean;
  studentConfirmed: boolean;
}

export interface Transaction {
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  type: 'session' | 'bonus' | 'penalty';
  sessionId?: string;
  timestamp: string;
  description: string;
}

export interface Match {
  id: string;
  userId1: string;
  userId2: string;
  matchedAt: string;
  compatibility: number;
  sharedSkills: Skill[];
}
