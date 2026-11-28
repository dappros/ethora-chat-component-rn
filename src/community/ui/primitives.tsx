import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { initials } from '../format';
import { palette, radius, space, type } from '../theme';
import type { CommunityUser, MediaItem } from '../types';
import { Icon, IconName } from './Icon';
import { Scene } from './Scene';

const AVATAR_TONES = ['#14513D', '#2B3236', '#1F7A59', '#4A5A52', '#33615A', '#3B4A55'];

const toneFor = (id: string) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
};

export const Avatar: React.FC<{ user: CommunityUser; size?: number }> = ({
  user,
  size = 40,
}) => {
  const bg = user.isOfficial ? palette.green900 : toneFor(user.id);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {user.avatarUrl ? (
        <Image source={{ uri: user.avatarUrl }} style={{ width: size, height: size }} />
      ) : (
        <Text
          style={{
            color: palette.white,
            fontSize: size * 0.38,
            fontWeight: '600',
            letterSpacing: 0.3,
          }}
        >
          {initials(user.displayName)}
        </Text>
      )}
    </View>
  );
};

export const MediaView: React.FC<{
  item: MediaItem;
  style?: StyleProp<ViewStyle>;
  aspectRatio?: number;
}> = ({ item, style, aspectRatio }) => (
  <View
    style={[
      { width: '100%', aspectRatio: aspectRatio ?? item.width / item.height, backgroundColor: palette.green100, overflow: 'hidden' },
      style,
    ]}
  >
    {item.uri ? (
      <Image source={{ uri: item.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
    ) : item.scene ? (
      <Scene scene={item.scene} />
    ) : null}
  </View>
);

export const Chip: React.FC<{
  label: string;
  active?: boolean;
  onPress?: () => void;
  testID?: string;
}> = ({ label, active, onPress, testID }) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    accessibilityState={{ selected: !!active }}
    onPress={onPress}
    style={[styles.chip, active && styles.chipActive]}
  >
    <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
  </Pressable>
);

export const Segmented: React.FC<{
  options: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}> = ({ options, value, onChange }) => (
  <View style={styles.segment}>
    {options.map((o) => {
      const active = o.key === value;
      return (
        <Pressable
          key={o.key}
          testID={`segment-${o.key}`}
          accessibilityRole="button"
          accessibilityState={{ selected: active }}
          onPress={() => onChange(o.key)}
          style={[styles.segmentItem, active && styles.segmentItemActive]}
        >
          <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
            {o.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

type ButtonTone = 'primary' | 'secondary' | 'ghost' | 'muted';

export const Button: React.FC<{
  label: string;
  onPress?: () => void;
  tone?: ButtonTone;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}> = ({ label, onPress, tone = 'primary', icon, loading, disabled, compact, testID, style }) => {
  const fg =
    tone === 'primary'
      ? palette.white
      : tone === 'muted'
        ? palette.graphite400
        : palette.green800;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        compact && styles.btnCompact,
        tone === 'primary' && styles.btnPrimary,
        tone === 'secondary' && styles.btnSecondary,
        tone === 'muted' && styles.btnMuted,
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={16} color={fg} strokeWidth={2.2} /> : null}
          <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
};

export const Badge: React.FC<{
  label: string;
  tone?: 'green' | 'amber' | 'red' | 'graphite';
  icon?: IconName;
}> = ({ label, tone = 'green', icon }) => {
  const map = {
    green: [palette.green50, palette.green800],
    amber: [palette.amberBg, palette.amber],
    red: [palette.redBg, palette.red],
    graphite: [palette.ground, palette.graphite500],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={12} color={fg} strokeWidth={2.4} /> : null}
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
};

export const EmptyState: React.FC<{
  icon: IconName;
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
}> = ({ icon, title, body, action }) => (
  <View style={styles.empty} testID="empty-state">
    <View style={styles.emptyIcon}>
      <Icon name={icon} size={26} color={palette.green800} />
    </View>
    <Text style={[type.headline, { textAlign: 'center' }]}>{title}</Text>
    <Text style={[type.body, styles.emptyBody]}>{body}</Text>
    {action ? (
      <Button label={action.label} tone="secondary" compact onPress={action.onPress} style={{ marginTop: space.lg }} />
    ) : null}
  </View>
);

export const Divider: React.FC = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: palette.green900, borderColor: palette.green900 },
  chipText: { fontSize: 14, fontWeight: '500', color: palette.graphite700 },
  chipTextActive: { color: palette.white },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#E6EBE8',
    borderRadius: radius.md,
    padding: 3,
  },
  segmentItem: {
    flex: 1,
    height: 34,
    borderRadius: radius.md - 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: { backgroundColor: palette.card },
  segmentText: { fontSize: 14, fontWeight: '500', color: palette.graphite500 },
  segmentTextActive: { color: palette.graphite900, fontWeight: '600' },
  btn: {
    height: 46,
    paddingHorizontal: space.xl,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnCompact: { height: 38, paddingHorizontal: space.lg, borderRadius: 12 },
  btnPrimary: { backgroundColor: palette.green800 },
  btnSecondary: { backgroundColor: palette.green50, borderWidth: 1, borderColor: palette.green100 },
  btnMuted: { backgroundColor: palette.ground, borderWidth: 1, borderColor: palette.line },
  btnText: { fontSize: 15, fontWeight: '600', letterSpacing: 0.1 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    height: 22,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 11.5, fontWeight: '600', letterSpacing: 0.2 },
  empty: {
    alignItems: 'center',
    paddingHorizontal: space.xxl,
    paddingTop: 72,
    paddingBottom: space.xxl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: palette.green50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  emptyBody: { textAlign: 'center', marginTop: space.xs, color: palette.graphite500 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.line },
});
