import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, TrendingDown, Clock, DollarSign, Calendar, Award, Target, Zap, Gift } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/contexts/AppContext';
import { Transaction } from '@/types';

export default function WalletScreen() {
  const { currentUser, transactions, students } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');

  const getStudentName = (userId: string) => {
    if (userId === 'system') return 'SkillSwap';
    if (userId === currentUser.id) return 'You';
    const student = students.find(s => s.id === userId);
    return student?.name || 'Unknown';
  };

  const renderTransaction = (transaction: Transaction) => {
    const isIncoming = transaction.toUserId === currentUser.id;
    const otherUserId = isIncoming ? transaction.fromUserId : transaction.toUserId;

    return (
      <View key={transaction.id} style={styles.transactionCard}>
        <View style={[styles.iconCircle, isIncoming ? styles.incomeCircle : styles.expenseCircle]}>
          {isIncoming ? (
            <TrendingUp size={20} color="#10B981" />
          ) : (
            <TrendingDown size={20} color="#EF4444" />
          )}
        </View>
        
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionTitle}>{transaction.description}</Text>
          <Text style={styles.transactionDate}>
            {getStudentName(otherUserId)} • {new Date(transaction.timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit'
            })}
          </Text>
        </View>
        
        <Text style={[styles.amount, isIncoming ? styles.incomeAmount : styles.expenseAmount]}>
          {isIncoming ? '+' : '-'}{transaction.amount}
        </Text>
      </View>
    );
  };

  const totalEarned = transactions
    .filter(t => t.toUserId === currentUser.id)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalSpent = transactions
    .filter(t => t.fromUserId === currentUser.id)
    .reduce((sum, t) => sum + t.amount, 0);

  const moneySaved = currentUser.hoursLearning * 25;

  const getFilteredTransactions = () => {
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    
    if (selectedPeriod === 'week') {
      return transactions.filter(t => new Date(t.timestamp).getTime() > weekAgo);
    } else if (selectedPeriod === 'month') {
      return transactions.filter(t => new Date(t.timestamp).getTime() > monthAgo);
    }
    return transactions;
  };

  const filteredTransactions = getFilteredTransactions();
  
  const periodEarned = filteredTransactions
    .filter(t => t.toUserId === currentUser.id)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const periodSpent = filteredTransactions
    .filter(t => t.fromUserId === currentUser.id)
    .reduce((sum, t) => sum + t.amount, 0);

  const netFlow = periodEarned - periodSpent;
  const creditVelocity = filteredTransactions.length > 0 ? 
    (periodEarned + periodSpent) / (selectedPeriod === 'week' ? 7 : selectedPeriod === 'month' ? 30 : 90) : 0;

  const mostActiveSkill = (() => {
    const skillCounts: { [key: string]: number } = {};
    transactions.forEach(t => {
      if (t.description) {
        const skillMatch = t.description.match(/Session: (.+)/);
        if (skillMatch) {
          skillCounts[skillMatch[1]] = (skillCounts[skillMatch[1]] || 0) + 1;
        }
      }
    });
    const topSkill = Object.entries(skillCounts).sort((a, b) => b[1] - a[1])[0];
    return topSkill ? topSkill[0] : 'None yet';
  })();

  const creditGoal = 50;
  const goalProgress = (currentUser.credits / creditGoal) * 100;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FFF5F5', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Credit Wallet</Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={['#FF6B6B', '#FF8E53']}
            style={styles.balanceCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.balanceHeader}>
              <View>
                <Text style={styles.balanceLabel}>Available Credits</Text>
                <Text style={styles.balance}>{currentUser.credits}</Text>
              </View>
              <TouchableOpacity 
                style={styles.addCreditsButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }
                }}
              >
                <Gift size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.goalProgress}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalLabel}>Goal: {creditGoal} credits</Text>
                <Text style={styles.goalPercentage}>{Math.min(Math.round(goalProgress), 100)}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${Math.min(goalProgress, 100)}%` }]} />
              </View>
            </View>

            <View style={styles.balanceStats}>
              <View style={styles.balanceStat}>
                <TrendingUp size={16} color="#FFF" />
                <Text style={styles.balanceStatText}>{totalEarned} lifetime</Text>
              </View>
              <View style={styles.balanceStat}>
                <TrendingDown size={16} color="#FFF" />
                <Text style={styles.balanceStatText}>{totalSpent} lifetime</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.periodSelector}>
            {(['week', 'month', 'all'] as const).map(period => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && styles.periodButtonActive
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setSelectedPeriod(period);
                }}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive
                ]}>
                  {period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'All Time'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.insightsGrid}>
            <View style={styles.insightCard}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.insightGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.insightIcon}>
                  {netFlow >= 0 ? (
                    <TrendingUp size={20} color="#FFF" />
                  ) : (
                    <TrendingDown size={20} color="#FFF" />
                  )}
                </View>
                <Text style={styles.insightValue}>{netFlow >= 0 ? '+' : ''}{netFlow}</Text>
                <Text style={styles.insightLabel}>Net Flow</Text>
              </LinearGradient>
            </View>

            <View style={styles.insightCard}>
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                style={styles.insightGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.insightIcon}>
                  <Zap size={20} color="#FFF" />
                </View>
                <Text style={styles.insightValue}>{creditVelocity.toFixed(1)}</Text>
                <Text style={styles.insightLabel}>Credits/Day</Text>
              </LinearGradient>
            </View>

            <View style={styles.insightCard}>
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                style={styles.insightGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.insightIcon}>
                  <Award size={20} color="#FFF" />
                </View>
                <Text style={styles.insightValue}>{transactions.length}</Text>
                <Text style={styles.insightLabel}>Transactions</Text>
              </LinearGradient>
            </View>
          </View>

          <View style={styles.highlightCard}>
            <View style={styles.highlightHeader}>
              <Target size={24} color="#8B5CF6" />
              <Text style={styles.highlightTitle}>Top Trading Skill</Text>
            </View>
            <Text style={styles.highlightValue}>{mostActiveSkill}</Text>
            <Text style={styles.highlightDescription}>
              Your most frequently exchanged skill in transactions
            </Text>
          </View>



          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>💰 Transaction History</Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>

            {filteredTransactions.length > 0 ? (
              <View style={styles.transactionsList}>
                {[...filteredTransactions].reverse().slice(0, 10).map(renderTransaction)}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>💳</Text>
                <Text style={styles.emptyText}>No transactions yet</Text>
                <Text style={styles.emptySubtext}>Complete sessions to see your transaction history</Text>
              </View>
            )}
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#ECFDF5' }]}>
                <Clock size={24} color="#10B981" />
              </View>
              <Text style={styles.statValue}>{currentUser.hoursTeaching}h</Text>
              <Text style={styles.statLabel}>Teaching</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
                <Calendar size={24} color="#F59E0B" />
              </View>
              <Text style={styles.statValue}>{currentUser.hoursLearning}h</Text>
              <Text style={styles.statLabel}>Learning</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#EDE9FE' }]}>
                <DollarSign size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.statValue}>${moneySaved}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>💡 Credit Pricing</Text>
            <View style={styles.infoItem}>
              <Text style={styles.infoBullet}>•</Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Common skills:</Text> 2 credits/hour
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoBullet}>•</Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Uncommon skills:</Text> 3 credits/hour
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoBullet}>•</Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Rare skills:</Text> 5 credits/hour
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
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
  balanceCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  addCreditsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
    marginBottom: 8,
    fontWeight: '600' as const,
  },
  balance: {
    fontSize: 48,
    fontWeight: '800' as const,
    color: '#FFF',
  },
  goalProgress: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600' as const,
  },
  goalPercentage: {
    fontSize: 13,
    color: '#FFF',
    fontWeight: '700' as const,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 4,
  },
  balanceStats: {
    flexDirection: 'row',
    gap: 20,
  },
  balanceStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  balanceStatText: {
    fontSize: 13,
    color: '#FFF',
    opacity: 0.9,
    fontWeight: '600' as const,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 4,
    marginBottom: 20,
    gap: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  periodButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#9CA3AF',
  },
  periodButtonTextActive: {
    color: '#1F2937',
  },
  insightsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  insightCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  insightGradient: {
    padding: 16,
    alignItems: 'center',
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightValue: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: '#FFF',
    marginBottom: 2,
  },
  insightLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600' as const,
  },
  highlightCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  highlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  highlightTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  highlightValue: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: '#8B5CF6',
    marginBottom: 8,
  },
  highlightDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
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
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600' as const,
  },
  section: {
    marginBottom: 24,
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
  seeAll: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '600' as const,
  },
  transactionsList: {
    gap: 12,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  incomeCircle: {
    backgroundColor: '#ECFDF5',
  },
  expenseCircle: {
    backgroundColor: '#FEF2F2',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 13,
    color: '#6B7280',
  },
  amount: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
  incomeAmount: {
    color: '#10B981',
  },
  expenseAmount: {
    color: '#EF4444',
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
  infoCard: {
    backgroundColor: '#FFF9E6',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#92400E',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoBullet: {
    fontSize: 16,
    color: '#92400E',
    marginRight: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#92400E',
    flex: 1,
    lineHeight: 20,
  },
  infoBold: {
    fontWeight: '700' as const,
  },
});
