import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, Star, TrendingUp, BookOpen, Clock, DollarSign, Edit, X, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { SKILLS } from '@/constants/skills';
import { Skill } from '@/types';
import { useApp } from '@/contexts/AppContext';

export default function ProfileScreen() {
  const { currentUser, updateUserSkills } = useApp();
  const [showOfferedModal, setShowOfferedModal] = useState(false);
  const [showWantedModal, setShowWantedModal] = useState(false);
  const [selectedOfferedSkills, setSelectedOfferedSkills] = useState<Skill[]>([]);
  const [selectedWantedSkills, setSelectedWantedSkills] = useState<Skill[]>([]);

  const moneySaved = currentUser.hoursLearning * 25;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FFF5F5', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity style={styles.settingsButton} activeOpacity={0.7}>
            <Settings size={24} color="#1F2937" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#FF6B6B', '#FF8E53']}
                style={styles.avatar}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.avatarText}>{currentUser.name[0]}</Text>
              </LinearGradient>
              <View style={styles.ratingBadge}>
                <Star size={14} color="#FFD93D" fill="#FFD93D" />
                <Text style={styles.ratingText}>{currentUser.rating}</Text>
              </View>
            </View>
            <Text style={styles.name}>{currentUser.name}</Text>
            <Text style={styles.major}>{currentUser.major} • Year {currentUser.year}</Text>
            <Text style={styles.joinDate}>
              Member since {new Date(currentUser.joinedDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <BookOpen size={24} color="#FF6B6B" />
              <Text style={styles.statValue}>{currentUser.totalSessions}</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </View>
            <View style={styles.statBox}>
              <Clock size={24} color="#4ECDC4" />
              <Text style={styles.statValue}>{currentUser.hoursTeaching}h</Text>
              <Text style={styles.statLabel}>Teaching</Text>
            </View>
            <View style={styles.statBox}>
              <TrendingUp size={24} color="#FFD93D" />
              <Text style={styles.statValue}>{currentUser.hoursLearning}h</Text>
              <Text style={styles.statLabel}>Learning</Text>
            </View>
            <View style={styles.statBox}>
              <DollarSign size={24} color="#10B981" />
              <Text style={styles.statValue}>${moneySaved}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>💎 Skills I Teach</Text>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setSelectedOfferedSkills([...currentUser.offeredSkills]);
                  setShowOfferedModal(true);
                }}
              >
                <Edit size={18} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
            <View style={styles.skillsGrid}>
              {currentUser.offeredSkills.map(skill => (
                <View key={skill.id} style={[styles.skillCard, { backgroundColor: skill.color }]}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillCategory}>{skill.category}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🎯 Skills I Want</Text>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setSelectedWantedSkills([...currentUser.wantedSkills]);
                  setShowWantedModal(true);
                }}
              >
                <Edit size={18} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
            <View style={styles.skillsGrid}>
              {currentUser.wantedSkills.map(skill => (
                <View key={skill.id} style={[styles.skillCard, { backgroundColor: skill.color }]}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillCategory}>{skill.category}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏆 Achievements</Text>
            <View style={styles.achievementsGrid}>
              {currentUser.achievements.map(achievement => (
                <View key={achievement.id} style={styles.achievementCard}>
                  <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                  <Text style={styles.achievementName}>{achievement.name}</Text>
                  <Text style={styles.achievementDesc}>{achievement.description}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.impactCard}>
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.impactGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.impactTitle}>🌟 Your Impact</Text>
              <Text style={styles.impactStat}>
                You&apos;ve helped {currentUser.totalSessions} students save ${moneySaved} total!
              </Text>
              <Text style={styles.impactDesc}>
                By sharing your knowledge, you&apos;re building a stronger campus community and making education more accessible for everyone.
              </Text>
            </LinearGradient>
          </View>
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={showOfferedModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowOfferedModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Skills I Teach</Text>
              <TouchableOpacity onPress={() => setShowOfferedModal(false)}>
                <X size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.skillModalScroll}>
              <Text style={styles.skillModalLabel}>Select skills you can teach:</Text>
              <View style={styles.skillSelectGrid}>
                {SKILLS.map(skill => {
                  const isSelected = selectedOfferedSkills.find(s => s.id === skill.id);
                  return (
                    <TouchableOpacity
                      key={skill.id}
                      style={[
                        styles.skillSelectCard,
                        isSelected && styles.skillSelectCardActive
                      ]}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        if (isSelected) {
                          setSelectedOfferedSkills(prev => prev.filter(s => s.id !== skill.id));
                        } else {
                          setSelectedOfferedSkills(prev => [...prev, skill]);
                        }
                      }}
                    >
                      <View style={[styles.skillSelectDot, { backgroundColor: skill.color }]} />
                      <View style={styles.skillSelectInfo}>
                        <Text style={styles.skillSelectName}>{skill.name}</Text>
                        <Text style={styles.skillSelectCategory}>{skill.category}</Text>
                      </View>
                      {isSelected && (
                        <View style={styles.checkIcon}>
                          <Check size={16} color="#FFF" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }
                  updateUserSkills(selectedOfferedSkills, currentUser.wantedSkills);
                  setShowOfferedModal(false);
                }}
              >
                <LinearGradient
                  colors={['#FF6B6B', '#FF8E53']}
                  style={styles.saveButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showWantedModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowWantedModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Skills I Want</Text>
              <TouchableOpacity onPress={() => setShowWantedModal(false)}>
                <X size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.skillModalScroll}>
              <Text style={styles.skillModalLabel}>Select skills you want to learn:</Text>
              <View style={styles.skillSelectGrid}>
                {SKILLS.map(skill => {
                  const isSelected = selectedWantedSkills.find(s => s.id === skill.id);
                  return (
                    <TouchableOpacity
                      key={skill.id}
                      style={[
                        styles.skillSelectCard,
                        isSelected && styles.skillSelectCardActive
                      ]}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        if (isSelected) {
                          setSelectedWantedSkills(prev => prev.filter(s => s.id !== skill.id));
                        } else {
                          setSelectedWantedSkills(prev => [...prev, skill]);
                        }
                      }}
                    >
                      <View style={[styles.skillSelectDot, { backgroundColor: skill.color }]} />
                      <View style={styles.skillSelectInfo}>
                        <Text style={styles.skillSelectName}>{skill.name}</Text>
                        <Text style={styles.skillSelectCategory}>{skill.category}</Text>
                      </View>
                      {isSelected && (
                        <View style={styles.checkIcon}>
                          <Check size={16} color="#FFF" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }
                  updateUserSkills(currentUser.offeredSkills, selectedWantedSkills);
                  setShowWantedModal(false);
                }}
              >
                <LinearGradient
                  colors={['#FF6B6B', '#FF8E53']}
                  style={styles.saveButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#1F2937',
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 0,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarText: {
    fontSize: 48,
    fontWeight: '800' as const,
    color: '#FFF',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  name: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  major: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  joinDate: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600' as const,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  skillCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    minWidth: 100,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFF',
    marginBottom: 4,
  },
  skillCategory: {
    fontSize: 12,
    color: '#FFF',
    opacity: 0.9,
    textTransform: 'capitalize' as const,
  },
  achievementsGrid: {
    gap: 12,
  },
  achievementCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  achievementIcon: {
    fontSize: 32,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 4,
    flex: 1,
  },
  achievementDesc: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
  },
  impactCard: {
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  impactGradient: {
    padding: 32,
  },
  impactTitle: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: '#FFF',
    marginBottom: 12,
  },
  impactStat: {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 12,
    fontWeight: '600' as const,
  },
  impactDesc: {
    fontSize: 15,
    color: '#FFF',
    opacity: 0.95,
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  skillModalScroll: {
    padding: 20,
  },
  skillModalLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 16,
  },
  skillSelectGrid: {
    gap: 12,
  },
  skillSelectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  skillSelectCardActive: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FF6B6B',
  },
  skillSelectDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  skillSelectInfo: {
    flex: 1,
  },
  skillSelectName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 2,
  },
  skillSelectCategory: {
    fontSize: 12,
    color: '#9CA3AF',
    textTransform: 'capitalize' as const,
  },
  checkIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  saveButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFF',
  },
});
