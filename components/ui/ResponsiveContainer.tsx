import React from 'react';
import { View, useWindowDimensions, StyleProp, ViewStyle } from 'react-native';
import { spacing } from '../../theme/tokens';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  maxWidth?: number;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  style,
  maxWidth = 840,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width > 600;

  return (
    <View
      style={[
        {
          width: '100%',
          alignSelf: 'center',
          maxWidth: isTablet ? maxWidth : undefined,
          paddingHorizontal: isTablet ? spacing.xl : spacing.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export function useIsTablet(): boolean {
  const { width } = useWindowDimensions();
  return width > 600;
}
