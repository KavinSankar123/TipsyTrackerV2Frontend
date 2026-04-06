import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../components';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/types';
import { eventsApi } from '../api';

type JoinEventScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'JoinEvent'>;
  route: {
    params: {
      userEmail: string;
    };
  };
};

interface FormErrors {
  inviteCode?: string;
  api?: string;
}

export const JoinEventScreen: React.FC<JoinEventScreenProps> = ({ navigation, route }) => {
  const { userEmail } = route.params;
  
  const [inviteCode, setInviteCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!inviteCode.trim()) {
      newErrors.inviteCode = 'Invite code is required';
    } else if (inviteCode.trim().length < 4) {
      newErrors.inviteCode = 'Please enter a valid invite code';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleJoinEvent = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors((prev) => ({ ...prev, api: undefined }));

    try {
      const response = await eventsApi.join({
        email: userEmail,
        invite_code: inviteCode.trim().toUpperCase(),
      });

      if (response.success && response.data) {
        navigation.replace('EventDashboard', {
          event: response.data.event,
          userEmail,
        });
      } else {
        if (response.statusCode === 404) {
          setErrors((prev) => ({
            ...prev,
            api: 'Event not found. Please check the invite code.',
          }));
        } else if (response.statusCode === 400) {
          setErrors((prev) => ({
            ...prev,
            api: response.error || 'This event is no longer active.',
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            api: response.error || 'Failed to join event. Please try again.',
          }));
        }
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
          <Text style={styles.emoji}>🔗</Text>
          <Text style={styles.title}>Join Event</Text>
          <Text style={styles.subtitle}>
            Enter the invite code shared by your friend
          </Text>
        </View>

        {errors.api && (
          <View style={styles.apiError}>
            <Text style={styles.apiErrorText}>{errors.api}</Text>
          </View>
        )}

        <View style={styles.form}>
          <Input
            label="Invite Code"
            placeholder="Enter code (e.g., ABC123)"
            value={inviteCode}
            onChangeText={(text) => {
              setInviteCode(text.toUpperCase());
              if (errors.inviteCode) setErrors((prev) => ({ ...prev, inviteCode: undefined }));
              if (errors.api) setErrors((prev) => ({ ...prev, api: undefined }));
            }}
            autoCapitalize="characters"
            error={errors.inviteCode}
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How it works</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>📱</Text>
            <Text style={styles.infoText}>Get the invite code from your group host</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>✅</Text>
            <Text style={styles.infoText}>You'll receive periodic check-in notifications</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>🤝</Text>
            <Text style={styles.infoText}>Your group can see if you're safe</Text>
          </View>
        </View>

        <Button
          title="Join Event"
          onPress={handleJoinEvent}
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
