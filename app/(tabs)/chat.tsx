import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

type Message = {
  id: string;
  sender: 'user' | 'ai';
  text: string;
};

export default function ChatScreen() {
  const { selectedAvatar, userName } = useAppContext();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'starter',
      sender: 'ai',
      text: `Hey ${userName || 'there'}! 👋 I see $34.99 in avoidable fees. Want help getting rid of them?`,
    },
  ]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage: Message = { id: `${Date.now()}-u`, sender: 'user', text: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.text, avatar: selectedAvatar.name }),
      });
      const data = await response.json();
      const aiText: string = data?.reply ?? "Let's break that down together.";
      setMessages((prev) => [...prev, { id: `${Date.now()}-a`, sender: 'ai', text: aiText }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-a`, sender: 'ai', text: "Let's start by cutting recurring fees first." },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topBarText}>
          {selectedAvatar.emoji || '🦊'} {selectedAvatar.name || 'Finley'}
        </Text>
        <View style={styles.onlineDot} />
      </View>

      <Text style={styles.disclaimer}>Educational only. Not licensed financial advice.</Text>

      <View style={styles.messages}>
        {messages.map((message) => (
          <View
            key={message.id}
            style={[styles.bubble, message.sender === 'user' ? styles.userBubble : styles.aiBubble]}>
            <Text style={styles.bubbleText}>{message.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask about spending, saving, goals..."
          placeholderTextColor={COLORS.gray}
          style={styles.input}
        />
        <Pressable style={styles.iconButton}>
          <Ionicons name="mic" size={18} color={COLORS.white} />
        </Pressable>
        <Pressable style={styles.iconButton} onPress={sendMessage}>
          <Ionicons name="send" size={18} color={COLORS.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: 58,
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  topBarText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3EE68A',
  },
  disclaimer: {
    marginTop: 12,
    marginBottom: 14,
    color: COLORS.gray,
    textAlign: 'center',
    fontSize: 12,
  },
  messages: {
    flex: 1,
    gap: 10,
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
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
    lineHeight: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    color: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
