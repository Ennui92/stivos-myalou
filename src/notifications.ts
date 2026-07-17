import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { vocative } from './content/coach';

// Rotating coach reminders. Warm, short, never nagging.
const BODIES = [
  'Ώρα για την προπόνηση του μυαλού. Δέκα λεπτά φτάνουν!',
  'Ο στίβος σε περιμένει. Μια μικρή προπόνηση σήμερα;',
  'Καλημέρα, προπονητή! Το μυαλό θέλει τα χιλιόμετρά του.',
  'Η συνέπεια κερδίζει τους αγώνες. Πάμε για σήμερα;',
  'Πέντε λέξεις, τρία παιχνίδια, ένα γερό μυαλό. Πάμε!',
];

export async function setupDailyReminder(hour: number, minute: number, name: string) {
  if (Platform.OS === 'web') return;
  try {
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Υπενθυμίσεις προπόνησης',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
    const body = BODIES[new Date().getDate() % BODIES.length];
    await Notifications.scheduleNotificationAsync({
      content: {
        title: name ? `Γεια σου, ${vocative(name)}!` : 'Στίβος του Μυαλού',
        body,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: 'reminders',
      },
    });
  } catch {
    // Notifications are a nice-to-have; never block the app on them.
  }
}

export async function cancelReminders() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Ignore.
  }
}
