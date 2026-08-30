import React from 'react';
import { Text as RNText, TextStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typography } from '../../theme/tokens';

export type TextVariant =
  | 'display'
  | 'heading'
  | 'title'
  | 'body'
  | 'bodyBold'
  | 'bodySmall'
  | 'bodySmallBold'
  | 'caption';

interface TextProps {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  numberOfLines?: number;
}

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  color,
  align = 'left',
  style,
  children,
  numberOfLines,
}) => {
  const { colors } = useTheme();
  const baseStyle = typography[variant];

  const defaultColor =
    variant === 'caption' || variant === 'bodySmall'
      ? colors.textSecondary
      : colors.textPrimary;

  return (
    <RNText
      numberOfLines={numberOfLines}
      style={[
        baseStyle,
        { color: color || defaultColor, textAlign: align },
        style,
      ]}
    >
      {children}
    </RNText>
  );
};
