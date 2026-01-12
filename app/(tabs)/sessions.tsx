import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Modal, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Clock, MapPin, Check, MessageCircle, ArrowRight, X, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/contexts/AppContext';
import { Session, Match } from '@/types';

export default function SessionsScreen() {
  const { sessions, matches, students, confirmSession, currentUser, bookSession } = useApp();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<{text: string, sender: 'me' | 'them', timestamp: string}[]>([]);
  const [showQuickReplies, setShowQuickReplies] = useState(true);

  const quickReplies = [
    "When are you free? 📅",
    "Let's meet at the library 📚",
    "Sounds great! 🎉",
    "What time works for you? ⏰",
    "I'm free this week!",
    "Can we do tomorrow? 🗓️",
  ];

  const upcomingSessions = sessions.filter(s => s.status === 'pending' || s.status === 'confirmed');
  const completedSessions = sessions.filter(s => s.status === 'completed');

  const handleConfirm = (sessionId: string, isTeacher: boolean) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    confirmSession(sessionId, isTeacher);
  };

  const getStudentName = (userId: string) => {
    if (userId === currentUser.id) return 'You';
    const student = students.find(s => s.id === userId);
    return student?.name || 'Unknown';
  };

  const renderSession = (session: Session) => {
    const isTeacher = session.teacherId === currentUser.id;
    const needsConfirmation = !session.teacherConfirmed || !session.studentConfirmed;
    const userConfirmed = isTeacher ? session.teacherConfirmed : session.studentConfirmed;

    return (
      <View key={session.id} style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <View style={[styles.skillDot, { backgroundColor: session.skill.color }]} />
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionTitle}>{session.skill.name}</Text>
            <Text style={styles.sessionRole}>
              {isTeacher ? '👨‍🏫 Teaching' : '📚 Learning'} • {getStudentName(isTeacher ? session.studentId : session.teacherId)}
            </Text>
          </View>
          <View style={styles.creditsBadge}>
            <Text style={styles.creditsText}>{isTeacher ? '+' : '-'}{session.credits}</Text>
          </View>
        </View>

        <View style={styles.sessionDetails}>
          <View style={styles.detailRow}>
            <Calendar size={16} color="#666" />
            <Text style={styles.detailText}>
              {new Date(session.scheduledAt).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit'
              })}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Clock size={16} color="#666" />
            <Text style={styles.detailText}>{session.duration} minutes</Text>
          </View>
          <View style={styles.detailRow}>
            <MapPin size={16} color="#666" />
            <Text style={styles.detailText}>{session.location}</Text>
          </View>
        </View>

        {session.status === 'pending' && needsConfirmation && !userConfirmed && (
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => handleConfirm(session.id, isTeacher)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#FF6B6B', '#FF8E53']}
              style={styles.confirmGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Check size={18} color="#FFF" />
              <Text style={styles.confirmText}>Confirm Completion</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {userConfirmed && (
          <View style={styles.waitingBadge}>
            <Text style={styles.waitingText}>
              ⏳ Waiting for {getStudentName(isTeacher ? session.studentId : session.teacherId)} to confirm
            </Text>
          </View>
        )}

        {session.status === 'completed' && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>✅ Completed</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FFF5F5', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>My Sessions</Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {matches.length > 0 && (
            <View style={styles.section}>
              <View style={styles.matchesHeader}>
                <View>
                  <Text style={styles.sectionTitle}>💫 Your Matches</Text>
                  <Text style={styles.sectionSubtitle}>Connect with {matches.length} skill swap partners</Text>
                </View>
                <View style={styles.matchCountBadge}>
                  <Text style={styles.matchCountText}>{matches.length}</Text>
                </View>
              </View>
              
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.matchesScrollContainer}
              >
                {matches.map(match => {
                  const student = students.find(s => s.id === match.userId2);
                  if (!student) return null;
                  
                  const youCanTeach = match.sharedSkills.filter(skill => 
                    currentUser.offeredSkills.find(s => s.id === skill.id)
                  );
                  const theyCanTeach = match.sharedSkills.filter(skill => 
                    student.offeredSkills.find(s => s.id === skill.id)
                  );
                  
                  return (
                    <TouchableOpacity 
                      key={match.id} 
                      style={styles.enhancedMatchCard} 
                      activeOpacity={0.7}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setSelectedMatch(match);
                        setShowBookingModal(true);
                      }}
                    >
                      <LinearGradient
                        colors={['#FF6B6B', '#FF8E53']}
                        style={styles.matchCardGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      >
                        <View style={styles.matchCardContent}>
                          <View style={styles.matchAvatarLarge}>
                            <Text style={styles.matchAvatarTextLarge}>{student.name[0]}</Text>
                            <View style={styles.onlineBadge} />
                          </View>
                          
                          <Text style={styles.matchNameLarge}>{student.name}</Text>
                          <Text style={styles.matchMajor}>{student.major} • Year {student.year}</Text>
                          
                          <View style={styles.compatibilityBar}>
                            <View style={[styles.compatibilityFill, { width: `${match.compatibility}%` }]} />
                            <Text style={styles.compatibilityText}>{match.compatibility}% Compatible</Text>
                          </View>

                          <View style={styles.skillExchangeSection}>
                            {youCanTeach.length > 0 && (
                              <View style={styles.exchangeRow}>
                                <Text style={styles.exchangeLabel}>You teach:</Text>
                                <View style={styles.skillChipsSmall}>
                                  {youCanTeach.slice(0, 2).map(skill => (
                                    <View key={skill.id} style={styles.skillChipSmall}>
                                      <Text style={styles.skillChipTextSmall}>{skill.name}</Text>
                                    </View>
                                  ))}
                                </View>
                              </View>
                            )}
                            
                            {theyCanTeach.length > 0 && (
                              <View style={styles.exchangeRow}>
                                <Text style={styles.exchangeLabel}>They teach:</Text>
                                <View style={styles.skillChipsSmall}>
                                  {theyCanTeach.slice(0, 2).map(skill => (
                                    <View key={skill.id} style={styles.skillChipSmall}>
                                      <Text style={styles.skillChipTextSmall}>{skill.name}</Text>
                                    </View>
                                  ))}
                                </View>
                              </View>
                            )}
                          </View>

                          <View style={styles.matchActions}>
                            <TouchableOpacity 
                              style={styles.chatButton}
                              onPress={(e) => {
                                e.stopPropagation();
                                if (Platform.OS !== 'web') {
                                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }
                                setSelectedMatch(match);
                                setShowChatModal(true);
                              }}
                            >
                              <MessageCircle size={18} color="#FFF" />
                            </TouchableOpacity>
                            <View style={styles.bookButtonContainer}>
                              <Text style={styles.bookButtonText}>Book Session</Text>
                              <ArrowRight size={16} color="#FFF" />
                            </View>
                          </View>
                        </View>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.matchInsightCard}>
                <Sparkles size={20} color="#8B5CF6" />
                <Text style={styles.insightText}>
                  You&apos;ve matched with {matches.length} students! Book your first session to start swapping skills.
                </Text>
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 Upcoming Sessions</Text>
            {upcomingSessions.length > 0 ? (
              upcomingSessions.map(renderSession)
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>📚</Text>
                <Text style={styles.emptyText}>No upcoming sessions</Text>
                <Text style={styles.emptySubtext}>Match with students and book your first session!</Text>
              </View>
            )}
          </View>

          {completedSessions.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>✅ Completed</Text>
              {completedSessions.map(renderSession)}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={showBookingModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setShowBookingModal(false);
          setSelectedMatch(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Book Session</Text>
              <TouchableOpacity onPress={() => {
                setShowBookingModal(false);
                setSelectedMatch(null);
              }}>
                <X size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>
            
            {selectedMatch && (() => {
              const student = students.find(s => s.id === selectedMatch.userId2);
              if (!student) return null;
              
              const theyCanTeach = selectedMatch.sharedSkills.filter(skill => 
                student.offeredSkills.find(s => s.id === skill.id)
              );
              
              return (
                <ScrollView key={selectedMatch.id} style={styles.modalScroll}>
                  <View style={styles.studentModalInfo}>
                    <View style={styles.modalAvatar}>
                      <Text style={styles.modalAvatarText}>{student.name[0]}</Text>
                    </View>
                    <Text style={styles.studentModalName}>{student.name}</Text>
                    <Text style={styles.studentModalMajor}>{student.major}</Text>
                  </View>

                  <Text style={styles.skillSelectLabel}>Select a skill to learn:</Text>
                  {theyCanTeach.map(skill => (
                    <TouchableOpacity
                      key={skill.id}
                      style={styles.skillSelectCard}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        }
                        bookSession(
                          student.id,
                          skill,
                          new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                          60,
                          'Library - Study Room 3'
                        );
                        setShowBookingModal(false);
                        setSelectedMatch(null);
                      }}
                    >
                      <View style={[styles.skillSelectDot, { backgroundColor: skill.color }]} />
                      <View style={styles.skillSelectInfo}>
                        <Text style={styles.skillSelectName}>{skill.name}</Text>
                        <Text style={styles.skillSelectCategory}>{skill.category} • {skill.rarity}</Text>
                      </View>
                      <ArrowRight size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              );
            })()}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showChatModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setShowChatModal(false);
          setSelectedMatch(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                {selectedMatch && (() => {
                  const student = students.find(s => s.id === selectedMatch.userId2);
                  return (
                    <>
                      <Text style={styles.modalTitle}>{student?.name || 'Chat'}</Text>
                      <Text style={styles.chatSubtitle}>Online now</Text>
                    </>
                  );
                })()}
              </View>
              <TouchableOpacity onPress={() => {
                setShowChatModal(false);
                setSelectedMatch(null);
              }}>
                <X size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chatScrollContent}>
              {chatMessages.length === 0 ? (
                <View style={styles.chatEmptyState}>
                  <MessageCircle size={48} color="#D1D5DB" />
                  <Text style={styles.chatEmptyText}>Start the conversation!</Text>
                  <Text style={styles.chatEmptySubtext}>Say hi and coordinate your skill swap session</Text>
                </View>
              ) : (
                chatMessages.map((msg, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.chatBubble,
                      msg.sender === 'me' ? styles.chatBubbleMe : styles.chatBubbleThem
                    ]}
                  >
                    <Text style={[
                      styles.chatText,
                      msg.sender === 'me' ? styles.chatTextMe : styles.chatTextThem
                    ]}>
                      {msg.text}
                    </Text>
                    <Text style={[
                      styles.chatTime,
                      msg.sender === 'me' ? styles.chatTimeMe : styles.chatTimeThem
                    ]}>
                      {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>

            {showQuickReplies && chatMessages.length < 3 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.quickRepliesScroll}
                contentContainerStyle={styles.quickRepliesContainer}
              >
                {quickReplies.map((reply, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.quickReplyChip}
                    onPress={() => {
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setChatMessages(prev => [...prev, {
                        text: reply,
                        sender: 'me',
                        timestamp: new Date().toISOString()
                      }]);
                      setShowQuickReplies(false);
                      
                      setTimeout(() => {
                        const responses = [
                          "Sounds great! When works for you?",
                          "Perfect! Let's meet at the library?",
                          "I'm free tomorrow afternoon!",
                          "Looking forward to it! 🎉",
                          "That time works for me!",
                          "Great! See you then 😊"
                        ];
                        setChatMessages(prev => [...prev, {
                          text: responses[Math.floor(Math.random() * responses.length)],
                          sender: 'them',
                          timestamp: new Date().toISOString()
                        }]);
                      }, 1000);
                    }}
                  >
                    <Text style={styles.quickReplyText}>{reply}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <View style={styles.chatInputContainer}>
              <TextInput
                style={styles.chatInput}
                placeholder="Type a message..."
                placeholderTextColor="#9CA3AF"
                value={chatMessage}
                onChangeText={setChatMessage}
                multiline
              />
              <TouchableOpacity 
                style={styles.chatSendButton}
                onPress={() => {
                  if (chatMessage.trim()) {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setChatMessages(prev => [...prev, {
                      text: chatMessage,
                      sender: 'me',
                      timestamp: new Date().toISOString()
                    }]);
                    setChatMessage('');
                    setShowQuickReplies(false);
                    
                    setTimeout(() => {
                      const responses = [
                        "Sounds great! When works for you?",
                        "Perfect! Let's meet at the library?",
                        "I'm free tomorrow afternoon!",
                        "Looking forward to it! 🎉",
                        "That time works for me!",
                        "Great! See you then 😊",
                        "That sounds perfect!",
                        "I'll be there! 👍"
                      ];
                      setChatMessages(prev => [...prev, {
                        text: responses[Math.floor(Math.random() * responses.length)],
                        sender: 'them',
                        timestamp: new Date().toISOString()
                      }]);
                    }, 1000);
                  }
                }}
              >
                <LinearGradient
                  colors={['#FF6B6B', '#FF8E53']}
                  style={styles.sendButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <ArrowRight size={20} color="#FFF" />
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
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#1F2937',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 0,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  matchesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  matchCountBadge: {
    backgroundColor: '#FF6B6B',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  matchCountText: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#FFF',
  },
  matchesScrollContainer: {
    paddingRight: 20,
    gap: 16,
  },
  enhancedMatchCard: {
    width: 280,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  matchCardGradient: {
    padding: 20,
  },
  matchCardContent: {
    alignItems: 'center',
  },
  matchAvatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: '#FFF',
  },
  matchAvatarTextLarge: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFF',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  matchNameLarge: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFF',
    marginBottom: 4,
  },
  matchMajor: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 16,
  },
  compatibilityBar: {
    width: '100%',
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compatibilityFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  compatibilityText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#FFF',
    zIndex: 1,
  },
  skillExchangeSection: {
    width: '100%',
    gap: 8,
    marginBottom: 16,
  },
  exchangeRow: {
    width: '100%',
  },
  exchangeLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 6,
    fontWeight: '600' as const,
  },
  skillChipsSmall: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillChipSmall: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  skillChipTextSmall: {
    fontSize: 11,
    color: '#FFF',
    fontWeight: '600' as const,
  },
  matchActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    alignItems: 'center',
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookButtonContainer: {
    flex: 1,
    height: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bookButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#FFF',
  },
  matchInsightCard: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    gap: 12,
    alignItems: 'center',
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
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
    paddingBottom: 40,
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
  modalScroll: {
    padding: 20,
  },
  studentModalInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalAvatarText: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFF',
  },
  studentModalName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  studentModalMajor: {
    fontSize: 14,
    color: '#6B7280',
  },
  skillSelectLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 12,
  },
  skillSelectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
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
  },
  sessionCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  skillDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  sessionRole: {
    fontSize: 14,
    color: '#6B7280',
  },
  creditsBadge: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  creditsText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FF6B6B',
  },
  sessionDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#6B7280',
  },
  confirmButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  confirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  confirmText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  waitingBadge: {
    backgroundColor: '#FFF9E6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  waitingText: {
    fontSize: 13,
    color: '#B8860B',
    textAlign: 'center',
  },
  completedBadge: {
    backgroundColor: '#ECFDF5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  completedText: {
    fontSize: 14,
    color: '#059669',
    textAlign: 'center',
    fontWeight: '600' as const,
  },
  emptyState: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  chatSubtitle: {
    fontSize: 13,
    color: '#10B981',
    marginTop: 2,
  },
  chatScroll: {
    flex: 1,
    padding: 20,
  },
  chatScrollContent: {
    flexGrow: 1,
  },
  chatEmptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  chatEmptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  chatEmptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  chatBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  chatBubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: '#FF6B6B',
  },
  chatBubbleThem: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
  },
  chatText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  chatTextMe: {
    color: '#FFF',
  },
  chatTextThem: {
    color: '#1F2937',
  },
  chatTime: {
    fontSize: 11,
  },
  chatTimeMe: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  chatTimeThem: {
    color: '#9CA3AF',
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 12,
    alignItems: 'flex-end',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
    maxHeight: 100,
  },
  chatSendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickRepliesScroll: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  quickRepliesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  quickReplyChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickReplyText: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500' as const,
  },
});
