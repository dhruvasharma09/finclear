import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

const TIPS = [
  'Fed held rates — good time to refinance private loans',
  'Index funds beat 90% of managed funds over 10 years',
  'HYSA accounts now offer 4.5-5% APY vs your 0.01%',
];

export default function HomeScreen() {
  const { userName, selectedAvatar } = useAppContext();
  const [showFeesModal, setShowFeesModal] = useState(false);
  const [showPendingTip, setShowPendingTip] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TIPS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const currentDate = useMemo(
    () => new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }),
    []
  );

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.greeting}>Good morning, {userName || 'there'} 👋</Text>
        <Text style={styles.date}>{currentDate}</Text>

        <LinearGradient colors={['#6C63FF', '#5A52E8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.balanceCard}>
          <Text style={styles.balanceAmount}>$2,847.32</Text>
          <Text style={styles.available}>Available: $2,801.83</Text>
          <View style={styles.pendingRow}>
            <Text style={styles.pending}>Pending: -$45.49</Text>
            <Pressable onPress={() => setShowPendingTip((prev) => !prev)}>
              <Ionicons name="information-circle-outline" size={16} color="#FFB347" />
            </Pressable>
          </View>
          {showPendingTip ? (
            <Text style={styles.pendingTooltip}>
              Pending = charges approved but not processed yet
            </Text>
          ) : null}
        </LinearGradient>

        <Pressable style={styles.alertBanner} onPress={() => setShowFeesModal(true)}>
          <Text style={styles.alertText}>⚠️ Hidden Fees: $34.99/month</Text>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Monthly Spend</Text>
          <View style={styles.spendRow}>
            <View style={styles.ringOuter}>
              <View style={styles.ringInner}>
                <Text style={styles.ringAmount}>$890</Text>
                <Text style={styles.ringMax}>/ $1200</Text>
              </View>
            </View>
            <View style={styles.pills}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Food $320</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Transport $110</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Bills $290</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Fun $170</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Upcoming Charges</Text>
          <Text style={styles.listItem}>Netflix — $15.99</Text>
          <Text style={styles.listItem}>Spotify — $9.99</Text>
          <Text style={styles.listItem}>Student Loan — $200</Text>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.sectionTitle}>Today&apos;s Tip from {selectedAvatar.name || 'Finley'}</Text>
          <Text style={styles.tipText}>{TIPS[tipIndex]}</Text>
        </View>
      </ScrollView>

      <Modal animationType="slide" transparent visible={showFeesModal} onRequestClose={() => setShowFeesModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Hidden Fees Breakdown</Text>
            <Text style={styles.sheetItem}>Overdraft Fee $12.99 — AVOIDABLE: Keep $25+ buffer</Text>
            <Text style={styles.sheetItem}>ATM Fee $3.50 — AVOIDABLE: Use bank&apos;s free ATM finder</Text>
            <Text style={styles.sheetItem}>Maintenance $18.50 — AVOIDABLE: Waived with direct deposit</Text>
            <Pressable style={styles.sheetButton}>
              <Text style={styles.sheetButtonText}>
                Ask {selectedAvatar.name || 'Finley'} how to avoid these →
              </Text>
            </Pressable>
            <Pressable onPress={() => setShowFeesModal(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  greeting: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '800',
  },
  date: {
    color: COLORS.gray,
    marginTop: 4,
    marginBottom: 14,
  },
  balanceCard: {
    borderRadius: 16,
    padding: 16,
  },
  balanceAmount: {
    color: COLORS.white,
    fontSize: 34,
    fontWeight: '800',
  },
  available: {
    marginTop: 10,
    color: '#3EE68A',
    fontWeight: '700',
  },
  pendingRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pending: {
    color: '#FFB347',
    fontWeight: '700',
  },
  pendingTooltip: {
    marginTop: 8,
    color: '#E8E8E8',
    fontSize: 12,
  },
  alertBanner: {
    marginTop: 14,
    backgroundColor: '#3A1016',
    borderColor: '#D5415A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  alertText: {
    color: '#FF879A',
    fontWeight: '700',
  },
  card: {
    marginTop: 14,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
  },
  sectionTitle: {
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: 10,
  },
  spendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  ringOuter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 9,
    borderColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    alignItems: 'center',
  },
  ringAmount: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 18,
  },
  ringMax: {
    color: COLORS.gray,
    fontSize: 12,
  },
  pills: {
    flex: 1,
    gap: 8,
  },
  pill: {
    backgroundColor: '#1E1E29',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  pillText: {
    color: COLORS.white,
    fontSize: 12,
  },
  listItem: {
    color: '#DFDFDF',
    marginBottom: 8,
  },
  tipCard: {
    marginTop: 14,
    backgroundColor: '#161627',
    borderColor: '#2A2A44',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  tipText: {
    color: COLORS.gray,
    lineHeight: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.card,
    padding: 18,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    gap: 10,
  },
  sheetTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  sheetItem: {
    color: '#DDD',
    lineHeight: 20,
  },
  sheetButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginTop: 10,
  },
  sheetButtonText: {
    color: COLORS.white,
    textAlign: 'center',
    fontWeight: '700',
  },
  closeText: {
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: 4,
  },
});
