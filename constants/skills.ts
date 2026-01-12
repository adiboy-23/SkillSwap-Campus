import { Skill } from '@/types';

export const SKILLS: Skill[] = [
  { id: 's1', name: 'Calculus', category: 'academic', rarity: 'common', color: '#FF6B6B' },
  { id: 's2', name: 'Piano', category: 'creative', rarity: 'uncommon', color: '#4ECDC4' },
  { id: 's3', name: 'Python', category: 'technical', rarity: 'common', color: '#95E1D3' },
  { id: 's4', name: 'Photography', category: 'creative', rarity: 'common', color: '#F38181' },
  { id: 's5', name: 'Spanish', category: 'language', rarity: 'common', color: '#FFA07A' },
  { id: 's6', name: 'Guitar', category: 'creative', rarity: 'uncommon', color: '#FFD93D' },
  { id: 's7', name: 'Physics', category: 'academic', rarity: 'uncommon', color: '#6BCB77' },
  { id: 's8', name: 'React Native', category: 'technical', rarity: 'uncommon', color: '#4D96FF' },
  { id: 's9', name: 'UI/UX Design', category: 'creative', rarity: 'uncommon', color: '#FF8FB1' },
  { id: 's10', name: 'Chemistry', category: 'academic', rarity: 'common', color: '#A8E6CF' },
  { id: 's11', name: 'Machine Learning', category: 'technical', rarity: 'rare', color: '#845EC2' },
  { id: 's12', name: 'French', category: 'language', rarity: 'uncommon', color: '#FF9671' },
  { id: 's13', name: 'Video Editing', category: 'creative', rarity: 'uncommon', color: '#FFC75F' },
  { id: 's14', name: 'Statistics', category: 'academic', rarity: 'common', color: '#C34A36' },
  { id: 's15', name: 'Java', category: 'technical', rarity: 'common', color: '#3DCCC7' },
  { id: 's16', name: 'Economics', category: 'academic', rarity: 'common', color: '#92A8D1' },
  { id: 's17', name: 'Cooking', category: 'lifestyle', rarity: 'common', color: '#F7B731' },
  { id: 's18', name: 'Yoga', category: 'lifestyle', rarity: 'uncommon', color: '#B8E994' },
  { id: 's19', name: 'Public Speaking', category: 'lifestyle', rarity: 'uncommon', color: '#EA8685' },
  { id: 's20', name: 'Data Science', category: 'technical', rarity: 'rare', color: '#5F27CD' },
];

export const CREDIT_RATES = {
  common: 2,
  uncommon: 3,
  rare: 5,
};

export const DURATION_MULTIPLIER = {
  30: 0.5,
  60: 1,
  90: 1.5,
  120: 2,
};
