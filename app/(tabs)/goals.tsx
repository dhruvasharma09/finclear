import { useEffect, useRef, useState } from 'react';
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

const COLORS = {
  bg: '#0A0A0F',
  card: '#13131A',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

type Goal = {
  id: string;
  name: string;
  progressText: string;
  percent: number;
  color: string;
};

const INITIAL_GOALS: Goal[] = [
  { id: '1', name: 'Emergency Fund', progressText: '$350/$1000', percent: 35, color: '#6C63FF' },
  { id: '2', name: 'Spring Break', progressText: '$300/$500', percent: 60, color: '#3EE68A' },
  { id: '3', name: 'Investment Starter', progressText: '$10/$100', percent: 10, color: '#5A8CFF' },
];

function GoalCard({ goal }: { goal: Goal }) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: goal.percent,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [goal.percent, widthAnim]);

  return (
    <View style={styles.goalCard}>
      <Text style={styles.goalTitle}>{goal.name}</Text>
      <Text style={styles.goalProgress}>{goal.progressText}</Text>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            { backgroundColor: goal.color, width: widthAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) },
          ]}
        />
      </View>
      <Text style={styles.percent}>{goal.percent}%</Text>
    </View>
  );
}

export default function GoalsScreen() {
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [showModal, setShowModal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalAmount, setGoalAmount] = useState('');

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your Financial Goals</Text>
        {goals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}

        <Pressable style={styles.addButton} onPress={() => setShowModal(true)}>
          <Text style={styles.addButtonText}>Add New Goal</Text>
        </Pressable>
      </ScrollView>

      <Modal transparent visible={showModal} animationType="fade" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Goal</Text>
            <TextInput
              value={goalName}
              onChangeText={setGoalName}
              placeholder="Goal name"
              placeholderTextColor={COLORS.gray}
              style={styles.input}
            />
            <TextInput
              value={goalAmount}
              onChangeText={setGoalAmount}
              placeholder="Target amount"
              placeholderTextColor={COLORS.gray}
              keyboardType="numeric"
              style={styles.input}
            />
            <Pressable
              style={styles.primaryButton}
              onPress={() => {
                if (!goalName.trim() || !goalAmount.trim()) return;
                setGoals((prev) => [
                  ...prev,
                  {
                    id: `${Date.now()}`,
                    name: goalName.trim(),
                    progressText: `$0/$${goalAmount.trim()}`,
                    percent: 0,
                    color: COLORS.purple,
                  },
                ]);
                setGoalName('');
                setGoalAmount('');
                setShowModal(false);
              }}>
              <Text style={styles.primaryText}>Save Goal</Text>
            </Pressable>
            <Pressable onPress={() => setShowModal(false)}>
              <Text style={styles.cancel}>Cancel</Text>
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
    paddingTop: 58,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  title: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 14,
  },
  goalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  goalTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },
  goalProgress: {
    color: COLORS.gray,
    marginTop: 4,
    marginBottom: 10,
  },
  progressTrack: {
    height: 10,
    backgroundColor: '#232333',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: 10,
    borderRadius: 999,
  },
  percent: {
    marginTop: 8,
    color: COLORS.white,
    fontWeight: '700',
  },
  addButton: {
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: COLORS.purple,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 14,
  },
  addButtonText: {
    color: COLORS.purple,
    fontSize: 16,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: COLORS.card,
    padding: 16,
  },
  modalTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A2A35',
    color: COLORS.white,
    backgroundColor: '#171722',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  primaryButton: {
    marginTop: 4,
    backgroundColor: COLORS.purple,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  cancel: {
    marginTop: 12,
    textAlign: 'center',
    color: COLORS.gray,
  },
});
