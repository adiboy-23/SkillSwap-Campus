import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { Student, Session, Transaction, Match, Skill } from '@/types';
import { MOCK_STUDENTS, CURRENT_USER } from '@/mocks/students';
import { CREDIT_RATES, DURATION_MULTIPLIER } from '@/constants/skills';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_initial_1',
    fromUserId: 'system',
    toUserId: 'user',
    amount: 10,
    type: 'bonus',
    timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Welcome Bonus',
  },
  {
    id: 'tx_initial_2',
    fromUserId: 'user',
    toUserId: '2',
    amount: 3,
    type: 'session',
    timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Session: Spanish',
  },
  {
    id: 'tx_initial_3',
    fromUserId: '3',
    toUserId: 'user',
    amount: 5,
    type: 'session',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Session: Guitar',
  },
  {
    id: 'tx_initial_4',
    fromUserId: 'user',
    toUserId: '4',
    amount: 2,
    type: 'session',
    timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Session: Calculus',
  },
  {
    id: 'tx_initial_5',
    fromUserId: '5',
    toUserId: 'user',
    amount: 3,
    type: 'session',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Session: Python',
  },
  {
    id: 'tx_initial_6',
    fromUserId: 'user',
    toUserId: '6',
    amount: 5,
    type: 'session',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Session: Photography',
  },
  {
    id: 'tx_initial_7',
    fromUserId: '7',
    toUserId: 'user',
    amount: 2,
    type: 'session',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Session: Web Development',
  },
];

export const [AppProvider, useApp] = createContextHook(() => {
  const [currentUser, setCurrentUser] = useState<Student>(CURRENT_USER);
  const [students] = useState<Student[]>(MOCK_STUDENTS);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [matches, setMatches] = useState<Match[]>([]);
  const [swipedStudents, setSwipedStudents] = useState<Set<string>>(new Set());
  const [loginStreak, setLoginStreak] = useState(5);
  const [lastLoginDate, setLastLoginDate] = useState<string>(new Date().toISOString());
  const [showStreakBonus, setShowStreakBonus] = useState(false);

  const calculateCompatibility = useCallback((student: Student): number => {
    let score = 0;
    const userOffered = currentUser.offeredSkills.map(s => s.id);
    const userWanted = currentUser.wantedSkills.map(s => s.id);
    const studentOffered = student.offeredSkills.map(s => s.id);
    const studentWanted = student.wantedSkills.map(s => s.id);

    const userCanTeachStudent = userOffered.filter(id => studentWanted.includes(id)).length;
    const studentCanTeachUser = studentOffered.filter(id => userWanted.includes(id)).length;

    score = (userCanTeachStudent + studentCanTeachUser) * 20;
    
    return Math.min(Math.max(score, 25), 95);
  }, [currentUser]);

  const availableStudents = useMemo(() => {
    return students.filter(s => !swipedStudents.has(s.id));
  }, [students, swipedStudents]);

  const handleSwipe = useCallback((studentId: string, direction: 'left' | 'right') => {
    setSwipedStudents(prev => new Set([...prev, studentId]));
    
    if (direction === 'right') {
      const student = students.find(s => s.id === studentId);
      if (student) {
        const compatibility = calculateCompatibility(student);
        const sharedSkills: Skill[] = [];
        
        currentUser.offeredSkills.forEach(skill => {
          if (student.wantedSkills.find(s => s.id === skill.id)) {
            sharedSkills.push(skill);
          }
        });
        
        student.offeredSkills.forEach(skill => {
          if (currentUser.wantedSkills.find(s => s.id === skill.id) && !sharedSkills.find(s => s.id === skill.id)) {
            sharedSkills.push(skill);
          }
        });

        const newMatch: Match = {
          id: `m${Date.now()}`,
          userId1: currentUser.id,
          userId2: studentId,
          matchedAt: new Date().toISOString(),
          compatibility,
          sharedSkills,
        };
        setMatches(prev => [...prev, newMatch]);
      }
    }
  }, [students, currentUser, calculateCompatibility]);

  const bookSession = useCallback((
    teacherId: string,
    skill: Skill,
    scheduledAt: string,
    duration: number,
    location: string
  ) => {
    const baseCredits = CREDIT_RATES[skill.rarity];
    const durationMult = DURATION_MULTIPLIER[duration as keyof typeof DURATION_MULTIPLIER] || 1;
    const credits = Math.round(baseCredits * durationMult);

    const newSession: Session = {
      id: `sess${Date.now()}`,
      teacherId,
      studentId: currentUser.id,
      skill,
      status: 'pending',
      scheduledAt,
      duration,
      location,
      credits,
      teacherConfirmed: false,
      studentConfirmed: false,
    };

    setSessions(prev => [...prev, newSession]);
    return newSession;
  }, [currentUser]);

  const confirmSession = useCallback((sessionId: string, isTeacher: boolean) => {
    setSessions(prev => prev.map(session => {
      if (session.id === sessionId) {
        const updated = {
          ...session,
          teacherConfirmed: isTeacher ? true : session.teacherConfirmed,
          studentConfirmed: !isTeacher ? true : session.studentConfirmed,
        };

        if (updated.teacherConfirmed && updated.studentConfirmed && session.status === 'pending') {
          updated.status = 'completed' as const;
          
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }

          const transaction: Transaction = {
            id: `tx${Date.now()}`,
            fromUserId: session.studentId,
            toUserId: session.teacherId,
            amount: session.credits,
            type: 'session',
            sessionId: session.id,
            timestamp: new Date().toISOString(),
            description: `Session: ${session.skill.name}`,
          };
          setTransactions(prev => [...prev, transaction]);

          if (session.studentId === currentUser.id) {
            setCurrentUser(prev => ({
              ...prev,
              credits: prev.credits - session.credits,
              hoursLearning: prev.hoursLearning + (session.duration / 60),
              totalSessions: prev.totalSessions + 1,
            }));
          } else if (session.teacherId === currentUser.id) {
            setCurrentUser(prev => ({
              ...prev,
              credits: prev.credits + session.credits,
              hoursTeaching: prev.hoursTeaching + (session.duration / 60),
              totalSessions: prev.totalSessions + 1,
            }));
          }
        } else if ((updated.teacherConfirmed && !updated.studentConfirmed && isTeacher) ||
                   (!updated.teacherConfirmed && updated.studentConfirmed && !isTeacher)) {
          setTimeout(() => {
            setSessions(innerPrev => innerPrev.map(innerSession => {
              if (innerSession.id === sessionId) {
                const finalUpdate = {
                  ...innerSession,
                  teacherConfirmed: true,
                  studentConfirmed: true,
                  status: 'completed' as const,
                };

                if (Platform.OS !== 'web') {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }

                const transaction: Transaction = {
                  id: `tx${Date.now()}`,
                  fromUserId: innerSession.studentId,
                  toUserId: innerSession.teacherId,
                  amount: innerSession.credits,
                  type: 'session',
                  sessionId: innerSession.id,
                  timestamp: new Date().toISOString(),
                  description: `Session: ${innerSession.skill.name}`,
                };
                setTransactions(txPrev => [...txPrev, transaction]);

                if (innerSession.studentId === currentUser.id) {
                  setCurrentUser(prev => ({
                    ...prev,
                    credits: prev.credits - innerSession.credits,
                    hoursLearning: prev.hoursLearning + (innerSession.duration / 60),
                    totalSessions: prev.totalSessions + 1,
                  }));
                } else if (innerSession.teacherId === currentUser.id) {
                  setCurrentUser(prev => ({
                    ...prev,
                    credits: prev.credits + innerSession.credits,
                    hoursTeaching: prev.hoursTeaching + (innerSession.duration / 60),
                    totalSessions: prev.totalSessions + 1,
                  }));
                }

                return finalUpdate;
              }
              return innerSession;
            }));
          }, 2000);
        }

        return updated;
      }
      return session;
    }));
  }, [currentUser]);

  const addCredits = useCallback((amount: number, reason: string) => {
    setCurrentUser(prev => ({
      ...prev,
      credits: prev.credits + amount,
    }));

    const transaction: Transaction = {
      id: `tx${Date.now()}`,
      fromUserId: 'system',
      toUserId: currentUser.id,
      amount,
      type: 'bonus',
      timestamp: new Date().toISOString(),
      description: reason,
    };
    setTransactions(prev => [...prev, transaction]);
  }, [currentUser]);

  const updateUserSkills = useCallback((offeredSkills: Skill[], wantedSkills: Skill[]) => {
    setCurrentUser(prev => ({
      ...prev,
      offeredSkills,
      wantedSkills,
    }));
  }, []);

  useEffect(() => {
    const checkDailyLogin = () => {
      const today = new Date().toDateString();
      const lastLogin = new Date(lastLoginDate).toDateString();
      
      if (today !== lastLogin) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const wasYesterday = yesterday.toDateString() === lastLogin;
        
        if (wasYesterday) {
          const newStreak = loginStreak + 1;
          setLoginStreak(newStreak);
          const bonus = Math.min(newStreak, 10);
          addCredits(bonus, `Daily Login Streak: Day ${newStreak}`);
          setShowStreakBonus(true);
          setTimeout(() => setShowStreakBonus(false), 3000);
        } else if (loginStreak > 0) {
          setLoginStreak(1);
          addCredits(1, 'Welcome back! Streak reset');
        }
        setLastLoginDate(new Date().toISOString());
      }
    };
    
    checkDailyLogin();
  }, [lastLoginDate, loginStreak, addCredits]);

  return {
    currentUser,
    setCurrentUser,
    students,
    availableStudents,
    sessions,
    transactions,
    matches,
    handleSwipe,
    bookSession,
    confirmSession,
    addCredits,
    calculateCompatibility,
    updateUserSkills,
    loginStreak,
    showStreakBonus,
  };
});
