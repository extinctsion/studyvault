import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';

interface ProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0 to 100
  color?: string;
  backgroundColor?: string;
  centerText?: string;
  centerSubtitle?: string;
  children?: React.ReactNode;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  size = 120,
  strokeWidth = 10,
  progress,
  color,
  backgroundColor,
  centerText,
  centerSubtitle,
  children,
}) => {
  const { colors } = useTheme();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const validProgress = Math.min(100, Math.max(0, progress));
  const strokeDashoffset = circumference - (circumference * validProgress) / 100;

  const activeColor = color || colors.primary;
  const bgStroke = backgroundColor || (colors.isDark ? colors.border : '#EEF2FF');

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        {/* Background Track Circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={bgStroke}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress Circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </Svg>

      <View style={[StyleSheet.absoluteFillObject, { alignItems: 'center', justifyContent: 'center' }]}>
        {children ? (
          children
        ) : (
          <>
            {centerText && (
              <Text variant="heading" style={{ fontWeight: '700' }}>
                {centerText}
              </Text>
            )}
            {centerSubtitle && (
              <Text variant="caption" color={colors.textSecondary}>
                {centerSubtitle}
              </Text>
            )}
          </>
        )}
      </View>
    </View>
  );
};
