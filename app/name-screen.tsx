import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

export default function NameScreen() {
  const router = useRouter();
  const { selectedAvatar, setUserName } = useAppContext();
  const [name, setName] = useState('');
  const bounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1.08, duration: 400, useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bounce]);

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.avatar, { transform: [{ scale: bounce }] }]}>
        {selectedAvatar.emoji || '🦊'}
      </Animated.Text>
      <Text style={styles.greeting}>Hi! I&apos;m {selectedAvatar.name || 'Finley'}</Text>
      <Text style={styles.question}>What should I call you?</Text>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
        placeholderTextColor={COLORS.gray}
        style={styles.input}
      />

      <Pressable
        style={[styles.button, !name.trim() && styles.buttonDisabled]}
        disabled={!name.trim()}
        onPress={() => {
          setUserName(name.trim());
          router.replace('/(tabs)/');
        }}>
        <Text style={styles.buttonText}>Let&apos;s Go →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  avatar: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 12,
  },
  greeting: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
  },
  question: {
    color: COLORS.gray,
    marginTop: 8,
    marginBottom: 20,
    fontSize: 17,
    textAlign: 'center',
  },
  input: {
    backgroundColor: COLORS.card,
    color: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#22222B',
  },
  button: {
    backgroundColor: COLORS.purple,
    borderRadius: 12,
    marginTop: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
