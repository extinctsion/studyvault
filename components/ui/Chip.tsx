import React from 'react';
import { TouchableOpacity, View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/tokens';
import { Text } from './Text';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  variant?: 'default' | 'urgent' | 'success' | 'info' | 'primary';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  variant = 'default',
  icon,
  style,
}) => {
  const { colors } = useTheme();

  const getColors = () => {
    if (selected) {
      return {
        bg: colors.primary,
        border: colors.primary,
        text: '#FFFFFF',
      };
    }

    switch (variant) {
      case 'urgent':
        return {
          bg: colors.warningLight,
          border: 'transparent',
          text: colors.warning,
        };
      case 'success':
        return {
          bg: colors.successLight,
          border: 'transparent',
          text: colors.success,
        };
      case 'info':
        return {
          bg: colors.infoLight,
          border: 'transparent',
          text: colors.info,
        };
      case 'primary':
        return {
          bg: colors.primaryLight,
          border: 'transparent',
          text: colors.primary,
        };
      default:
        return {
          bg: colors.isDark ? colors.cardElevated : colors.card,
          border: colors.border,
          text: colors.textPrimary,
        };
    }
  };

  const { bg, border, text } = getColors();

  const chipStyle: ViewStyle = {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: bg,
    borderWidth: 1,
    borderColor: border,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[chipStyle, style]}
        accessibilityRole="button"
      >
        {icon && <View style={{ marginRight: spacing.xs }}>{icon}</View>}
        <Text variant="caption" color={text} style={{ fontWeight: '700' }}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[chipStyle, style]}>
      {icon && <View style={{ marginRight: spacing.xs }}>{icon}</View>}
      <Text variant="caption" color={text} style={{ fontWeight: '700' }}>
        {label}
      </Text>
    </View>
  );
};
