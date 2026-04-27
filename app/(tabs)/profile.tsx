import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

const SETTINGS = ['Notifications', 'Privacy', 'About', 'Disconnect Bank'];

export default function ProfileScreen() {
  const { selectedAvatar } = useAppContext();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.avatarEmoji}>{selectedAvatar.emoji || '🦊'}</Text>
        <View style={styles.initialsCircle}>
          <Text style={styles.initials}>AS</Text>
        </View>
      </View>

      <Text style={styles.name}>Alex Student</Text>
      <Text style={styles.connected}>Chase Bank Connected ✓</Text>

      <View style={styles.settingsCard}>
        {SETTINGS.map((setting) => (
          <Pressable key={setting} style={styles.settingRow}>
            <Text style={styles.settingText}>{setting}</Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.gray} />
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.logoutButton}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingTop: 58,
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 48,
  },
  initialsCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 18,
  },
  name: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 14,
  },
  connected: {
    color: '#3EE68A',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
    fontWeight: '600',
  },
  settingsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    overflow: 'hidden',
  },
  settingRow: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomColor: '#1F1F2B',
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingText: {
    color: COLORS.white,
    fontSize: 15,
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: '#2A1820',
    borderColor: '#7F3C52',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FF8CA0',
    fontWeight: '700',
  },
});
