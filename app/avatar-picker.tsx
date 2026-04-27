import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar, useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

const AVATARS: Avatar[] = [
  { name: 'Penny the Panda', emoji: '🐼', personality: 'Calm, careful with money' },
  { name: 'Marcus the Monkey', emoji: '🐒', personality: 'Energetic, loves growth' },
  { name: 'Sammy the Seagull', emoji: '🪶', personality: 'Free-spirited, minimalist' },
  { name: 'Timmy the Tiger', emoji: '🐯', personality: 'Bold, aggressive saver' },
  { name: 'Leo the Lion', emoji: '🦁', personality: 'Confident, leadership money moves' },
  { name: 'Patty the Penguin', emoji: '🐧', personality: 'Patient, long-term thinker' },
  { name: 'Dolly the Dolphin', emoji: '🐬', personality: 'Smart, adaptable' },
  { name: 'Pam the Porcupine', emoji: '🦔', personality: 'Defensive, risk-averse' },
  { name: 'William the Whale', emoji: '🐳', personality: 'Big picture, large investments' },
  { name: 'Kathy the Cat', emoji: '🐱', personality: 'Independent, passive income' },
  { name: 'Dan the Dog', emoji: '🐶', personality: 'Loyal, consistent habits' },
  { name: 'Harry the Horse', emoji: '🐴', personality: 'Hardworking, grind mentality' },
  { name: 'Ethan the Hawk', emoji: '🦅', personality: 'Sharp-eyed, finds hidden deals' },
];

export default function AvatarPickerScreen() {
  const router = useRouter();
  const { setAvatar } = useAppContext();
  const [selected, setSelected] = useState<string | null>(null);

  const selectedAvatar = useMemo(
    () => AVATARS.find((avatar) => avatar.name === selected) ?? null,
    [selected]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Your AI Companion</Text>
      <Text style={styles.subtitle}>They&apos;ll guide you through your finances</Text>

      <FlatList
        data={AVATARS}
        keyExtractor={(item) => item.name}
        numColumns={3}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const isSelected = selected === item.name;
          return (
            <Pressable
              onPress={() => setSelected(item.name)}
              style={[styles.card, isSelected && styles.cardSelected]}>
              {isSelected ? (
                <View style={styles.checkWrap}>
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.purple} />
                </View>
              ) : null}
              <Text style={styles.emoji}>{item.emoji}</Text>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.personality} numberOfLines={2}>
                {item.personality}
              </Text>
            </Pressable>
          );
        }}
      />

      <Pressable
        disabled={!selectedAvatar}
        style={[styles.continueButton, !selectedAvatar && styles.continueDisabled]}
        onPress={() => {
          if (!selectedAvatar) return;
          setAvatar(selectedAvatar);
          router.push('/connect-bank');
        }}>
        <Text style={styles.continueText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 24,
  },
  title: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.gray,
    marginTop: 8,
    marginBottom: 18,
    fontSize: 15,
  },
  grid: {
    paddingBottom: 20,
  },
  row: {
    gap: 10,
    marginBottom: 10,
  },
  card: {
    flex: 1,
    minHeight: 140,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'transparent',
    padding: 10,
    position: 'relative',
  },
  cardSelected: {
    borderColor: COLORS.purple,
  },
  checkWrap: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
  emoji: {
    fontSize: 28,
    marginTop: 6,
    marginBottom: 8,
  },
  name: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  personality: {
    color: COLORS.gray,
    marginTop: 4,
    fontSize: 11,
    lineHeight: 14,
  },
  continueButton: {
    marginTop: 10,
    backgroundColor: COLORS.purple,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  continueDisabled: {
    opacity: 0.45,
  },
  continueText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
  },
});
