import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

const COLORS = {
  bg: '#0A0A0F',
  purple: '#6C63FF',
  white: '#FFF',
  gray: '#888',
};

export default function SplashScreen() {
  const router = useRouter();
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }).start();
    }, 2000);

    const navTimer = setTimeout(() => {
      router.replace('/avatar-picker');
    }, 5000);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.03, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
      pulseLoop.stop();
    };
  }, [pulse, router, subtitleOpacity]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Text style={styles.title}>FinClear</Text>
      </Animated.View>
      <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
        Your Personal Wealth Manager
      </Animated.Text>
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
  title: {
    color: COLORS.white,
    fontSize: 42,
    fontWeight: '800',
    textShadowColor: COLORS.purple,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  subtitle: {
    marginTop: 12,
    color: COLORS.gray,
    fontSize: 16,
    fontWeight: '500',
  },
});
