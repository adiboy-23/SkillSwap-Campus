import React, { useState, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated, PanResponder, Image, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Heart, Star, BookOpen, Clock, TrendingUp, Flame } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/contexts/AppContext';
import { Student } from '@/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

export default function DiscoverScreen() {
  const { availableStudents, handleSwipe, calculateCompatibility, students, loginStreak, showStreakBonus } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedStudent, setMatchedStudent] = useState<Student | null>(null);
  
  const position = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(0.95)).current;
  const matchScale = useRef(new Animated.Value(0)).current;

  const currentStudent = availableStudents[currentIndex];

  const trendingSkills = useMemo(() => {
    const skillCount: Record<string, { skill: any; count: number }> = {};
    
    students.forEach(student => {
      student.offeredSkills.forEach(skill => {
        if (skillCount[skill.id]) {
          skillCount[skill.id].count++;
        } else {
          skillCount[skill.id] = { skill, count: 1 };
        }
      });
    });
    
    return Object.values(skillCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map(item => ({ ...item.skill, popularity: item.count }));
  }, [students]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > SWIPE_THRESHOLD) {
          swipeRight(gestureState);
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          swipeLeft(gestureState);
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const swipeRight = (gestureState?: { dy: number }) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    Animated.timing(position, {
      toValue: { x: SCREEN_WIDTH + 100, y: gestureState?.dy || 0 },
      duration: 250,
      useNativeDriver: false,
    }).start(() => {
      handleSwipe(currentStudent.id, 'right');
      setMatchedStudent(currentStudent);
      setShowMatch(true);
      
      Animated.spring(matchScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
      
      setTimeout(() => {
        setShowMatch(false);
        matchScale.setValue(0);
        nextCard();
      }, 2500);
    });
  };

  const swipeLeft = (gestureState?: { dy: number }) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    Animated.timing(position, {
      toValue: { x: -SCREEN_WIDTH - 100, y: gestureState?.dy || 0 },
      duration: 250,
      useNativeDriver: false,
    }).start(() => {
      handleSwipe(currentStudent.id, 'left');
      nextCard();
    });
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      tension: 50,
      friction: 7,
      useNativeDriver: false,
    }).start();
  };

  const nextCard = () => {
    position.setValue({ x: 0, y: 0 });
    setCurrentIndex(prev => prev + 1);
    
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleLikePress = () => {
    if (currentStudent) swipeRight();
  };

  const handlePassPress = () => {
    if (currentStudent) swipeLeft();
  };

  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  if (!currentStudent) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#FF6B6B', '#FF8E53']} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>🎉 You&apos;ve seen everyone!</Text>
          <Text style={styles.emptyText}>Check back later for new skill swappers</Text>
        </SafeAreaView>
      </View>
    );
  }

  const compatibility = calculateCompatibility(currentStudent);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FFF5F5', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.logo}>SkillSwap</Text>
          <View style={styles.headerRight}>
            <View style={styles.streakBadge}>
              <Flame size={16} color="#FF6B6B" />
              <Text style={styles.streakText}>{loginStreak}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{availableStudents.length} nearby</Text>
            </View>
          </View>
        </View>

        {showStreakBonus && (
          <Animated.View style={styles.streakBonusBanner}>
            <LinearGradient
              colors={['#FF6B6B', '#FF8E53']}
              style={styles.streakBonusGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Flame size={24} color="#FFF" />
              <View>
                <Text style={styles.streakBonusTitle}>Daily Streak Bonus!</Text>
                <Text style={styles.streakBonusText}>Day {loginStreak} • +{Math.min(loginStreak, 10)} credits</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.trendingSection}
          contentContainerStyle={styles.trendingContent}
        >
          <View style={styles.trendingHeader}>
            <TrendingUp size={16} color="#FF6B6B" />
            <Text style={styles.trendingTitle}>Trending</Text>
          </View>
          {trendingSkills.map(skill => (
            <View key={skill.id} style={[styles.trendingChip, { backgroundColor: skill.color }]}>
              <Text style={styles.trendingSkillText}>{skill.name}</Text>
              <View style={styles.popularityBadge}>
                <Text style={styles.popularityText}>{skill.popularity}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.cardContainer}>
          {availableStudents[currentIndex + 1] && (
            <Animated.View style={[styles.card, styles.nextCard, { transform: [{ scale }] }]}>
              <Image
                source={{ uri: availableStudents[currentIndex + 1].avatar }}
                style={styles.cardImage}
              />
            </Animated.View>
          )}

          <Animated.View
            style={[
              styles.card,
              {
                transform: [
                  { translateX: position.x },
                  { translateY: position.y },
                  { rotate },
                ],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <Image source={{ uri: currentStudent.avatar }} style={styles.cardImage} />
            
            <Animated.View style={[styles.likeStamp, { opacity: likeOpacity }]}>
              <Text style={styles.stampText}>MATCH</Text>
            </Animated.View>
            
            <Animated.View style={[styles.nopeStamp, { opacity: nopeOpacity }]}>
              <Text style={styles.stampText}>PASS</Text>
            </Animated.View>

            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              style={styles.gradient}
            />

            <View style={styles.cardInfo}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.name}>{currentStudent.name}</Text>
                  <View style={styles.row}>
                    <BookOpen size={14} color="#FFF" />
                    <Text style={styles.major}>{currentStudent.major}</Text>
                    <Text style={styles.year}>Year {currentStudent.year}</Text>
                  </View>
                </View>
                <View style={styles.compatibilityBadge}>
                  <Text style={styles.compatibilityText}>{compatibility}%</Text>
                </View>
              </View>

              <Text style={styles.bio}>{currentStudent.bio}</Text>

              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Star size={14} color="#FFD93D" fill="#FFD93D" />
                  <Text style={styles.statText}>{currentStudent.rating}</Text>
                </View>
                <View style={styles.stat}>
                  <Clock size={14} color="#FFF" />
                  <Text style={styles.statText}>{currentStudent.totalSessions} sessions</Text>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>💎 Can Teach</Text>
                <View style={styles.skillsRow}>
                  {currentStudent.offeredSkills.map(skill => (
                    <View key={skill.id} style={[styles.skillChip, { backgroundColor: skill.color }]}>
                      <Text style={styles.skillText}>{skill.name}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🎯 Wants to Learn</Text>
                <View style={styles.skillsRow}>
                  {currentStudent.wantedSkills.map(skill => (
                    <View key={skill.id} style={[styles.skillChip, { backgroundColor: skill.color }]}>
                      <Text style={styles.skillText}>{skill.name}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </Animated.View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.passButton]}
            onPress={handlePassPress}
            activeOpacity={0.7}
          >
            <X size={32} color="#FF6B6B" strokeWidth={3} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.likeButton]}
            onPress={handleLikePress}
            activeOpacity={0.7}
          >
            <Heart size={32} color="#FFF" fill="#FFF" strokeWidth={0} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {showMatch && matchedStudent && (
        <View style={styles.matchOverlay}>
          <BlurView intensity={100} style={StyleSheet.absoluteFill} />
          <Animated.View style={[styles.matchContent, { transform: [{ scale: matchScale }] }]}>
            <Text style={styles.matchTitle}>It&apos;s a Match! 🎉</Text>
            <Text style={styles.matchText}>
              You and {matchedStudent.name} can swap skills!
            </Text>
            <View style={styles.matchAvatars}>
              <Image source={{ uri: matchedStudent.avatar }} style={styles.matchAvatar} />
            </View>
          </Animated.View>
        </View>
      )}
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
    paddingVertical: 16,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800' as const,
    background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)',
    color: '#FF6B6B',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  streakBadge: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '700' as const,
  },
  badgeText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  streakBonusBanner: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  streakBonusGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  streakBonusTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFF',
  },
  streakBonusText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  trendingSection: {
    maxHeight: 60,
    marginBottom: 12,
  },
  trendingContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 10,
  },
  trendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 16,
  },
  trendingTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#FF6B6B',
  },
  trendingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 8,
  },
  trendingSkillText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#FFF',
  },
  popularityBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
  },
  popularityText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#FFF',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT * 0.65,
    borderRadius: 24,
    backgroundColor: '#FFF',
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
  },
  nextCard: {
    zIndex: -1,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  cardInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFF',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  major: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  year: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  compatibilityBadge: {
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  compatibilityText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700' as const,
  },
  bio: {
    fontSize: 15,
    color: '#FFF',
    opacity: 0.9,
    marginBottom: 12,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700' as const,
    marginBottom: 8,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600' as const,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
    paddingVertical: 24,
  },
  actionButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  passButton: {
    backgroundColor: '#FFF',
  },
  likeButton: {
    backgroundColor: '#FF6B6B',
  },
  likeStamp: {
    position: 'absolute',
    top: 80,
    right: 40,
    borderWidth: 6,
    borderColor: '#4ECDC4',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    transform: [{ rotate: '20deg' }],
  },
  nopeStamp: {
    position: 'absolute',
    top: 80,
    left: 40,
    borderWidth: 6,
    borderColor: '#FF6B6B',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    transform: [{ rotate: '-20deg' }],
  },
  stampText: {
    fontSize: 32,
    fontWeight: '900' as const,
    color: '#FFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#FFF',
    opacity: 0.9,
    textAlign: 'center',
  },
  matchOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  matchContent: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: SCREEN_WIDTH - 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  matchTitle: {
    fontSize: 36,
    fontWeight: '800' as const,
    color: '#FF6B6B',
    marginBottom: 12,
    textAlign: 'center',
  },
  matchText: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  matchAvatars: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  matchAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#FF6B6B',
  },
});
