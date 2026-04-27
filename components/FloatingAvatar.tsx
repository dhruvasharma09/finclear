import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

type ScreenKey = 'dashboard' | 'goals' | 'profile' | 'chat';

type FloatingAvatarProps = {
  currentScreen: ScreenKey;
};

type ChatMessage = {
  id: string;
  sender: 'user' | 'ai';
  text: string;
};

const SUGGESTIONS: Record<ScreenKey, string[]> = {
  dashboard: ['What are my hidden fees?', 'How do I reduce spending?', 'Explain pending charges'],
  goals: ['How fast can I reach my goal?', 'Should I invest instead?', 'Best savings strategy?'],
  profile: ['Is my bank safe?', 'Should I switch banks?', 'How does Plaid work?'],
  chat: ["What's a Roth IRA?", 'How do I start investing?', 'Explain my spending'],
};

export default function FloatingAvatar({ currentScreen }: FloatingAvatarProps) {
  const { selectedAvatar, userName } = useAppContext();
  const [visible, setVisible] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 1100, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  const headerName = selectedAvatar.name || 'Finley';
  const headerEmoji = selectedAvatar.emoji || '🦊';
  const suggestions = useMemo(() => SUGGESTIONS[currentScreen] ?? SUGGESTIONS.dashboard, [currentScreen]);

  const sendToChat = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: `${Date.now()}-u`, sender: 'user', text: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          avatarName: selectedAvatar.name,
          avatarPersonality: selectedAvatar.personality,
          userName,
        }),
      });
      const data = await response.json();
      const reply = data?.reply ?? 'I can help you build a simple plan right now.';
      setMessages((prev) => [...prev, { id: `${Date.now()}-a`, sender: 'ai', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-a`, sender: 'ai', text: 'Try starting with your top monthly expense.' },
      ]);
    }
  };

  return (
    <>
      <Animated.View style={[styles.fabWrap, { transform: [{ translateY: floatAnim }] }]}>
        <Pressable style={styles.fab} onPress={() => setVisible(true)}>
          <Text style={styles.fabEmoji}>{headerEmoji}</Text>
        </Pressable>
      </Animated.View>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.headerRow}>
              <Text style={styles.headerText}>
                {headerEmoji} {headerName} - Ask me anything
              </Text>
              <Pressable onPress={() => setVisible(false)}>
                <Ionicons name="close" size={20} color={COLORS.gray} />
              </Pressable>
            </View>
            <Text style={styles.disclaimer}>Educational info only, not financial advice</Text>

            <ScrollView style={styles.chatArea} contentContainerStyle={styles.chatContent}>
              {messages.map((msg) => (
                <View
                  key={msg.id}
                  style={[styles.bubble, msg.sender === 'user' ? styles.userBubble : styles.aiBubble]}>
                  <Text style={styles.bubbleText}>{msg.text}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.suggestionRow}>
              {suggestions.map((suggestion) => (
                <Pressable
                  key={suggestion}
                  style={styles.suggestion}
                  onPress={() => {
                    void sendToChat(suggestion);
                  }}>
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.inputRow}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Type your question..."
                placeholderTextColor={COLORS.gray}
                style={styles.input}
              />
              <Pressable style={styles.sendButton} onPress={() => void sendToChat(input)}>
                <Ionicons name="send" size={16} color={COLORS.white} />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fabWrap: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    zIndex: 20,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabEmoji: {
    fontSize: 30,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 14,
    minHeight: '60%',
    maxHeight: '80%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },
  disclaimer: {
    color: COLORS.gray,
    fontSize: 12,
    marginTop: 6,
    marginBottom: 10,
  },
  chatArea: {
    flex: 1,
    marginBottom: 10,
  },
  chatContent: {
    gap: 8,
  },
  bubble: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    maxWidth: '85%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.purple,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#1E1E26',
  },
  bubbleText: {
    color: COLORS.white,
  },
  suggestionRow: {
    gap: 8,
    marginBottom: 10,
  },
  suggestion: {
    backgroundColor: '#20202A',
    borderColor: '#2D2D3B',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  suggestionText: {
    color: COLORS.white,
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: '#191922',
    borderColor: '#2D2D3A',
    borderWidth: 1,
    color: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
