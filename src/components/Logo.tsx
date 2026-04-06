import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
}

export const Logo: React.FC<LogoProps> = ({ size = 'large' }) => {
  const sizeConfig = {
    small: { icon: 32, text: typography.h3 },
    medium: { icon: 48, text: typography.h2 },
    large: { icon: 64, text: typography.h1 },
  };

  const config = sizeConfig[size];

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, { width: config.icon, height: config.icon }]}>
        <Text style={[styles.icon, { fontSize: config.icon * 0.6 }]}>🍸</Text>
      </View>
      <Text style={[styles.title, config.text]}>TipsyTracker</Text>
      <Text style={styles.tagline}>Stay safe together</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  iconContainer: {
    backgroundColor: colors.accent.primaryLight,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  icon: {
    textAlign: 'center',
  },
  title: {
    color: colors.text.primary,
    fontWeight: '700',
  },
  tagline: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginTop: 4,
  },
});
