import React from 'react';
import {
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/tokens';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();

  const getContainerStyle = (): ViewStyle => {
    let bg = colors.primary;
    let border = 'transparent';

    if (variant === 'secondary') {
      bg = colors.primaryLight;
    } else if (variant === 'outline') {
      bg = 'transparent';
      border = colors.border;
    } else if (variant === 'ghost') {
      bg = 'transparent';
    } else if (variant === 'danger') {
      bg = colors.error;
    }

    if (disabled) {
      bg = colors.isDark ? colors.border : '#E2E8F0';
    }

    let minHeight = 48;
    let paddingHorizontal = spacing.lg;

    if (size === 'sm') {
      minHeight = 38;
      paddingHorizontal = spacing.md;
    } else if (size === 'lg') {
      minHeight = 54;
      paddingHorizontal = spacing.xxl;
    }

    return {
      minHeight,
      backgroundColor: bg,
      borderRadius: radius.md,
      borderWidth: variant === 'outline' ? 1 : 0,
      borderColor: border,
      paddingHorizontal,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: disabled && !loading ? 0.6 : 1,
    };
  };

  const getTextColor = (): string => {
    if (disabled) return colors.textMuted;
    if (variant === 'primary' || variant === 'danger') return '#FFFFFF';
    if (variant === 'secondary') return colors.primary;
    if (variant === 'outline' || variant === 'ghost') return colors.textPrimary;
    return colors.primary;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text
            variant={size === 'sm' ? 'bodySmallBold' : 'bodyBold'}
            color={getTextColor()}
            style={[{ marginLeft: icon ? spacing.xs : 0 }, textStyle]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};
