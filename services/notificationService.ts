import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  },

  async scheduleDailyReminder(hour: number = 20, minute: number = 0): Promise<string | null> {
    if (Platform.OS === 'web') return null;
    const hasPerm = await this.requestPermissions();
    if (!hasPerm) return null;

    // Cancel existing reminders first
    await Notifications.cancelAllScheduledNotificationsAsync();

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to Study! 📚',
        body: 'Keep your streak alive with a focused study session today.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  },

  async scheduleExamReminder(title: string, examDateStr: string): Promise<string | null> {
    if (Platform.OS === 'web') return null;
    const hasPerm = await this.requestPermissions();
    if (!hasPerm) return null;

    const examDate = new Date(examDateStr);
    // Schedule 1 day before exam at 9:00 AM
    const reminderDate = new Date(examDate.valueOf() - 86400000);
    reminderDate.setHours(9, 0, 0, 0);

    if (reminderDate.valueOf() <= Date.now()) return null;

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `Exam Tomorrow: ${title} ⚠️`,
        body: `Your exam is tomorrow. Time for a final quick review!`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });
  },
};
