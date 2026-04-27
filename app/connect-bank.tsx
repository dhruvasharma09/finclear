import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

export default function ConnectBankScreen() {
  const router = useRouter();
  const { selectedAvatar } = useAppContext();
  const [loading, setLoading] = useState(false);

  const openPlaid = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/plaid-link', { method: 'POST' });
      const data = await response.json();
      const hasLinkToken = Boolean(data?.link_token);
      const url: string = hasLinkToken ? 'https://plaid.com/docs/link/' : 'https://plaid.com';
      await WebBrowser.openBrowserAsync(url);
      router.push('/name-screen');
    } catch {
      await WebBrowser.openBrowserAsync('https://plaid.com');
      router.push('/name-screen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrap}>
        <Text style={styles.avatar}>{selectedAvatar.emoji || '🦊'}</Text>
      </View>
      <Text style={styles.title}>I&apos;ll keep your data safe 🔒</Text>
      <Text style={styles.subtitle}>Securely connect your account to personalize your insights.</Text>

      <Pressable style={styles.button} onPress={openPlaid} disabled={loading}>
        <Ionicons name="link" size={18} color={COLORS.white} />
        <Text style={styles.buttonText}>{loading ? 'Connecting...' : 'Connect Your Bank'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  avatarWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  avatar: {
    fontSize: 64,
  },
  title: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.gray,
    marginTop: 10,
    marginBottom: 26,
    textAlign: 'center',
    fontSize: 15,
  },
  button: {
    backgroundColor: COLORS.purple,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
  },
});
