// Tiny synthesized sounds (bundled WAVs, no copyrighted material).
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useStore } from './store/useStore';

const sources = {
  gun: require('../assets/sounds/gun.wav'),
  success: require('../assets/sounds/success.wav'),
  fail: require('../assets/sounds/fail.wav'),
  tap: require('../assets/sounds/tap.wav'),
  fanfare: require('../assets/sounds/fanfare.wav'),
} as const;

type SoundName = keyof typeof sources;
const players: Partial<Record<SoundName, AudioPlayer>> = {};
let audioReady = false;

async function ensureAudioMode() {
  if (audioReady) return;
  audioReady = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
  } catch {
    // Non-fatal.
  }
}

export function play(name: SoundName) {
  if (!useStore.getState().settings.soundOn) return;
  void ensureAudioMode();
  try {
    let p = players[name];
    if (!p) {
      p = createAudioPlayer(sources[name]);
      players[name] = p;
    }
    p.seekTo(0);
    p.play();
  } catch {
    // Sound must never crash a game.
  }
}

export function buzz(kind: 'tap' | 'success' | 'error') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'tap') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (kind === 'success') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (kind === 'error') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {
    // Haptics must never crash a game.
  }
}
