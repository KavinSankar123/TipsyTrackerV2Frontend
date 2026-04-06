import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/types';
import { Event, EventParticipant } from '../api';

type EventDashboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EventDashboard'>;
  route: {
    params: {
      event: Event;
      userEmail: string;
    };
  };
};

const StatusIndicator: React.FC<{ status: EventParticipant['status'] }> = ({ status }) => {
  const statusConfig = {
    safe: { color: colors.status.safe, label: 'Safe' },
    warning: { color: colors.status.warning, label: 'Pending' },
    danger: { color: colors.status.danger, label: 'Needs Help' },
    pending: { color: colors.text.tertiary, label: 'Waiting' },
  };

  const config = statusConfig[status];

  return (
    <View style={[styles.statusBadge, { backgroundColor: config.color + '20' }]}>
      <View style={[styles.statusDot, { backgroundColor: config.color }]} />
      <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
};

const ParticipantCard: React.FC<{ participant: EventParticipant }> = ({ participant }) => {
  return (
    <View style={styles.participantCard}>
      <View style={styles.participantInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {participant.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.participantDetails}>
          <Text style={styles.participantName}>{participant.name}</Text>
          {participant.last_check_in && (
            <Text style={styles.lastCheckIn}>
              Last check-in: {new Date(participant.last_check_in).toLocaleTimeString()}
            </Text>
          )}
        </View>
      </View>
      <StatusIndicator status={participant.status} />
    </View>
  );
};

export const EventDashboardScreen: React.FC<EventDashboardScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { event, userEmail } = route.params;
  const isHost = event.email === userEmail;

  // Mock participants for now - this will come from API polling
  const [participants] = useState<EventParticipant[]>([
    { email: userEmail, name: 'You', status: 'safe', last_check_in: new Date().toISOString() },
  ]);

  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleShareInvite = async () => {
    try {
      await Share.share({
        message: `Join my TipsyTracker event "${event.event_name}"!\n\nInvite code: ${event.invite_code}\n\nDownload TipsyTracker to stay safe together.`,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share invite code');
    }
  };

  const handleLeaveEvent = () => {
    Alert.alert(
      'Leave Event',
      'Are you sure you want to leave this event? Your group won\'t be able to see your status.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Leave', 
          style: 'destructive',
          onPress: () => navigation.replace('Home'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Event Header */}
        <View style={styles.eventHeader}>
          <View style={styles.eventTitleRow}>
            <Text style={styles.eventName}>{event.event_name}</Text>
            {isHost && (
              <View style={styles.hostBadge}>
                <Text style={styles.hostBadgeText}>Host</Text>
              </View>
            )}
          </View>
          <Text style={styles.eventTime}>
            {formatTime(event.start_time)} - {formatTime(event.end_time)}
          </Text>
        </View>

        {/* Invite Code Card */}
        <View style={styles.inviteCard}>
          <Text style={styles.inviteLabel}>Invite Code</Text>
          <Text style={styles.inviteCode}>{event.invite_code}</Text>
          <Button
            title="Share with Friends"
            onPress={handleShareInvite}
            variant="secondary"
            size="medium"
          />
        </View>

        {/* Quick Check-in Section */}
        <View style={styles.checkInSection}>
          <Text style={styles.sectionTitle}>Quick Check-in</Text>
          <View style={styles.checkInButtons}>
            <TouchableOpacity style={styles.checkInButtonSafe}>
              <Text style={styles.checkInEmoji}>✅</Text>
              <Text style={styles.checkInButtonText}>I'm Okay</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.checkInButtonHelp}>
              <Text style={styles.checkInEmoji}>🆘</Text>
              <Text style={styles.checkInButtonTextDanger}>Need Help</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Participants Section */}
        <View style={styles.participantsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Group Status</Text>
            <Text style={styles.participantCount}>{participants.length} people</Text>
          </View>
          
          {participants.map((participant, index) => (
            <ParticipantCard key={participant.email + index} participant={participant} />
          ))}

          {participants.length === 1 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>👋</Text>
              <Text style={styles.emptyStateText}>
                Share the invite code to add friends to this event
              </Text>
            </View>
          )}
        </View>

        {/* Leave Event */}
        <TouchableOpacity style={styles.leaveButton} onPress={handleLeaveEvent}>
          <Text style={styles.leaveButtonText}>Leave Event</Text>
        </TouchableOpacity>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  eventHeader: {
    marginBottom: spacing.lg,
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  eventName: {
    ...typography.h1,
    color: colors.text.primary,
    flex: 1,
  },
  hostBadge: {
    backgroundColor: colors.accent.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  hostBadgeText: {
    ...typography.caption,
    color: colors.accent.primary,
    fontWeight: '600',
  },
  eventTime: {
    ...typography.body,
    color: colors.text.secondary,
  },
  inviteCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  inviteLabel: {
    ...typography.label,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  inviteCode: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.accent.primary,
    letterSpacing: 4,
    marginBottom: spacing.md,
  },
  checkInSection: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  checkInButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  checkInButtonSafe: {
    flex: 1,
    backgroundColor: colors.status.safeLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.status.safe,
  },
  checkInButtonHelp: {
    flex: 1,
    backgroundColor: colors.status.dangerLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.status.danger,
  },
  checkInEmoji: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  checkInButtonText: {
    ...typography.button,
    color: colors.status.safe,
  },
  checkInButtonTextDanger: {
    ...typography.button,
    color: colors.status.danger,
  },
  participantsSection: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  participantCount: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  participantCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.h3,
    color: colors.accent.primary,
  },
  participantDetails: {
    flex: 1,
  },
  participantName: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '600',
  },
  lastCheckIn: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyStateEmoji: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  emptyStateText: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  leaveButton: {
    alignItems: 'center',
    padding: spacing.md,
  },
  leaveButtonText: {
    ...typography.body,
    color: colors.status.danger,
  },
});
