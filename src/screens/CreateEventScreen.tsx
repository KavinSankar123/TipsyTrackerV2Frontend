import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../components';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/types';
import { eventsApi } from '../api';

type CreateEventScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreateEvent'>;
  route: {
    params: {
      userEmail: string;
    };
  };
};

interface FormErrors {
  eventName?: string;
  inviteCode?: string;
  time?: string;
  api?: string;
}

export const CreateEventScreen: React.FC<CreateEventScreenProps> = ({ navigation, route }) => {
  const { userEmail } = route.params;
  
  const [eventName, setEventName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date(Date.now() + 4 * 60 * 60 * 1000)); // 4 hours from now
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const formatDateTime = (date: Date): string => {
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!eventName.trim()) {
      newErrors.eventName = 'Event name is required';
    } else if (eventName.trim().length < 3) {
      newErrors.eventName = 'Event name must be at least 3 characters';
    }

    if (!inviteCode.trim()) {
      newErrors.inviteCode = 'Invite code is required';
    } else if (inviteCode.trim().length < 4) {
      newErrors.inviteCode = 'Invite code must be at least 4 characters';
    } else if (!/^[A-Z0-9]+$/.test(inviteCode.trim().toUpperCase())) {
      newErrors.inviteCode = 'Invite code can only contain letters and numbers';
    }

    if (endTime <= startTime) {
      newErrors.time = 'End time must be after start time';
    }

    const now = new Date();
    if (startTime < now) {
      newErrors.time = 'Start time cannot be in the past';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateEvent = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors((prev) => ({ ...prev, api: undefined }));

    try {
      const response = await eventsApi.create({
        email: userEmail,
        event_name: eventName.trim(),
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        invite_code: inviteCode.trim().toUpperCase(),
      });

      if (response.success && response.data) {
        navigation.replace('EventDashboard', { 
          event: response.data.event,
          userEmail,
        });
      } else {
        setErrors((prev) => ({
          ...prev,
          api: response.error || 'Failed to create event. Please try again.',
        }));
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        api: 'An unexpected error occurred. Please try again.',
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const onStartTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowStartPicker(false);
    }
    if (selectedDate) {
      setStartTime(selectedDate);
      if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
    }
  };

  const onEndTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndPicker(false);
    }
    if (selectedDate) {
      setEndTime(selectedDate);
      if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>Create Event</Text>
          <Text style={styles.subtitle}>
            Set up a group session to keep everyone safe
          </Text>
        </View>

        {errors.api && (
          <View style={styles.apiError}>
            <Text style={styles.apiErrorText}>{errors.api}</Text>
          </View>
        )}

        <View style={styles.form}>
          <Input
            label="Event Name"
            placeholder="e.g., Friday Night Out"
            value={eventName}
            onChangeText={(text) => {
              setEventName(text);
              if (errors.eventName) setErrors((prev) => ({ ...prev, eventName: undefined }));
            }}
            autoCapitalize="words"
            error={errors.eventName}
          />

          <Input
            label="Invite Code"
            placeholder="e.g., PARTY2026"
            value={inviteCode}
            onChangeText={(text) => {
              setInviteCode(text.toUpperCase());
              if (errors.inviteCode) setErrors((prev) => ({ ...prev, inviteCode: undefined }));
            }}
            autoCapitalize="characters"
            error={errors.inviteCode}
          />

          <View style={styles.timeSection}>
            <Text style={styles.label}>Start Time</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => {
                setPickerMode('date');
                setShowStartPicker(true);
              }}
            >
              <Text style={styles.timeButtonText}>{formatDateTime(startTime)}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.timeSection}>
            <Text style={styles.label}>End Time</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => {
                setPickerMode('date');
                setShowEndPicker(true);
              }}
            >
              <Text style={styles.timeButtonText}>{formatDateTime(endTime)}</Text>
            </TouchableOpacity>
          </View>

          {errors.time && (
            <Text style={styles.timeError}>{errors.time}</Text>
          )}

          {(showStartPicker || showEndPicker) && (
            <DateTimePicker
              value={showStartPicker ? startTime : endTime}
              mode="datetime"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={showStartPicker ? onStartTimeChange : onEndTimeChange}
              minimumDate={new Date()}
              themeVariant="dark"
            />
          )}

          {Platform.OS === 'ios' && (showStartPicker || showEndPicker) && (
            <Button
              title="Done"
              onPress={() => {
                setShowStartPicker(false);
                setShowEndPicker(false);
              }}
              variant="secondary"
              size="medium"
              style={{ marginTop: spacing.sm }}
            />
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>What happens next?</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>🔗</Text>
            <Text style={styles.infoText}>Share your invite code with friends to join</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>🔔</Text>
            <Text style={styles.infoText}>Everyone will receive check-in reminders</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>👀</Text>
            <Text style={styles.infoText}>You can see everyone's status in real-time</Text>
          </View>
        </View>

        <Button
          title="Create Event"
          onPress={handleCreateEvent}
          loading={isLoading}
          disabled={isLoading}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  backButton: {
    paddingVertical: spacing.md,
  },
  backButtonText: {
    ...typography.body,
    color: colors.accent.primary,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  apiError: {
    backgroundColor: colors.status.dangerLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.status.danger,
  },
  apiErrorText: {
    ...typography.bodySmall,
    color: colors.status.danger,
  },
  form: {
    marginBottom: spacing.lg,
  },
  timeSection: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.label,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  timeButton: {
    backgroundColor: colors.ui.inputBackground,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.ui.border,
    padding: spacing.md,
    minHeight: 52,
    justifyContent: 'center',
  },
  timeButtonText: {
    ...typography.body,
    color: colors.text.primary,
  },
  timeError: {
    ...typography.caption,
    color: colors.status.danger,
    marginTop: spacing.xs,
  },
  infoCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  infoTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoIcon: {
    fontSize: 20,
    marginRight: spacing.md,
  },
  infoText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    flex: 1,
  },
});
