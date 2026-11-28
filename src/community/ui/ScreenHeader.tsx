import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette, space, type } from '../theme';
import { Icon } from './Icon';

export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
  /** Compact bar for pushed screens. */
  compact?: boolean;
}> = ({ title, subtitle, right, onBack, compact }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + (compact ? 6 : 10) }]}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable
            testID="header-back"
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={10}
            onPress={onBack}
            style={styles.back}
          >
            <Icon name="back" size={22} color={palette.graphite900} strokeWidth={2.2} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={compact ? type.title : type.display} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? <Text style={[type.caption, { marginTop: 2 }]}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    backgroundColor: palette.ground,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  back: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
