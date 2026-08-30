import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius } from '../../theme/tokens';

interface ProgressBarProps {
  progress: number; // 0 to 100
  height?: number;
  color?: string;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 8,
  color,
  backgroundColor,
  style,
}) => {
  const { colors } = useTheme();

  const validProgress = Math.min(100, Math.max(0, progress));
  const activeColor = color || colors.primary;
  const trackColor = backgroundColor || (colors.isDark ? colors.border : '#E2E8F0');

  return (
    <View
      style={[
        {
          height,
          backgroundColor: trackColor,
          borderRadius: radius.full,
          overflow: 'hidden',
          width: '100%',
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${validProgress}%`,
          height: '100%',
          backgroundColor: activeColor,
          borderRadius: radius.full,
        }}
      />
    </View>
  );
};
