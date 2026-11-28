import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDemoCommand } from '../demoBus';
import { communityStore } from '../store';
import { palette, radius, space, type } from '../theme';
import type { GeoTag, MediaItem, SceneId } from '../types';
import { useCommunityState } from '../useCommunity';
import { Icon } from '../ui/Icon';
import { Avatar, Button, MediaView } from '../ui/primitives';
import { Scene } from '../ui/Scene';

const MAX = 500;

const SAMPLE_SCENES: { id: SceneId; label: string }[] = [
  { id: 'dusk-road', label: 'Dusk road' },
  { id: 'forest-charge', label: 'Charging stop' },
  { id: 'alpine', label: 'Alpine pass' },
  { id: 'coast', label: 'Coast' },
];

const PLACES: GeoTag[] = [
  { label: 'Prague, Vltava embankment', latitude: 50.07, longitude: 14.41 },
  { label: 'Brno, Technology Park', latitude: 49.2, longitude: 16.6 },
  { label: 'Mladá Boleslav, town centre', latitude: 50.41, longitude: 14.9 },
  { label: 'Dresden, Elbe valley', latitude: 51.05, longitude: 13.74 },
];

type Sheet = 'photo' | 'place' | null;

/** Optional native photo library; the demo works without it. */
async function pickFromLibrary(): Promise<MediaItem | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ImagePicker = require('expo-image-picker');
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    const asset = res?.assets?.[0];
    if (res?.canceled || !asset) return null;
    return {
      id: `m_${Date.now()}`,
      type: 'image',
      uri: asset.uri,
      width: asset.width ?? 1600,
      height: asset.height ?? 1000,
    };
  } catch {
    return null;
  }
}

export const ComposeScreen: React.FC<{
  onClose: () => void;
  onSubmitted: () => void;
}> = ({ onClose, onSubmitted }) => {
  const state = useCommunityState();
  const insets = useSafeAreaInsets();
  const [body, setBody] = useState('');
  const [photo, setPhoto] = useState<MediaItem | null>(null);
  const [place, setPlace] = useState<GeoTag | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);

  const canPost = body.trim().length > 0 || !!photo;

  const submit = () => {
    if (!canPost) return;
    communityStore.createPost({
      body,
      media: photo ? [photo] : [],
      location: place,
    });
    onSubmitted();
  };

  useDemoCommand((c) => {
    switch (c.type) {
      case 'compose.type':
        setBody(c.payload);
        break;
      case 'compose.sheet':
        setSheet(c.payload);
        break;
      case 'compose.photo':
        setPhoto({ id: `m_${c.payload}`, type: 'image', scene: c.payload, width: 1600, height: 1000 });
        setSheet(null);
        break;
      case 'compose.place':
        setPlace(PLACES[c.payload]);
        setSheet(null);
        break;
      case 'compose.submit':
        submit();
        break;
    }
  });

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        <Pressable testID="compose-cancel" onPress={onClose} hitSlop={10}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
        <Text style={type.headline}>New post</Text>
        <Button
          testID="compose-submit"
          label="Post"
          compact
          disabled={!canPost}
          tone={canPost ? 'primary' : 'muted'}
          onPress={submit}
        />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }}
      >
        <View style={styles.author}>
          <Avatar user={state.me} size={40} />
          <View>
            <Text style={type.headline}>{state.me.displayName}</Text>
            <Text style={type.caption}>
              Posting to {state.me.country} community
            </Text>
          </View>
        </View>

        <TextInput
          testID="compose-input"
          value={body}
          onChangeText={(t) => setBody(t.slice(0, MAX))}
          placeholder="Share a trip, a tip or a question"
          placeholderTextColor={palette.graphite400}
          multiline
          style={styles.input}
          textAlignVertical="top"
        />
        <Text style={[type.caption, styles.counter]}>{`${body.length}/${MAX}`}</Text>

        {photo ? (
          <View style={styles.photoWrap}>
            <MediaView item={photo} aspectRatio={16 / 10} style={{ borderRadius: radius.md }} />
            <Pressable
              testID="photo-remove"
              accessibilityLabel="Remove photo"
              onPress={() => setPhoto(null)}
              style={styles.remove}
            >
              <Icon name="close" size={16} color={palette.white} strokeWidth={2.6} />
            </Pressable>
          </View>
        ) : null}

        {place ? (
          <View style={styles.placeRow}>
            <Icon name="pin" size={16} color={palette.green800} />
            <Text style={[type.body, { flex: 1, color: palette.green800, fontWeight: '500' }]}>
              {place.label}
            </Text>
            <Pressable testID="place-remove" hitSlop={10} onPress={() => setPlace(null)}>
              <Icon name="close" size={16} color={palette.graphite400} />
            </Pressable>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable testID="add-photo" style={styles.action} onPress={() => setSheet('photo')}>
            <Icon name="image" size={20} color={palette.green800} />
            <Text style={styles.actionText}>Photo</Text>
          </Pressable>
          <Pressable testID="add-location" style={styles.action} onPress={() => setSheet('place')}>
            <Icon name="pin" size={20} color={palette.green800} />
            <Text style={styles.actionText}>Location</Text>
          </Pressable>
        </View>

        <View style={styles.note}>
          <Icon name="clock" size={16} color={palette.graphite500} />
          <Text style={[type.caption, { flex: 1 }]}>
            Posts are reviewed before they appear in the feed. You will get a
            notification as soon as yours is approved.
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={sheet !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSheet(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSheet(null)} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.grabber} />
          {sheet === 'photo' ? (
            <>
              <Text style={[type.title, { marginBottom: space.md }]}>Add a photo</Text>
              <View style={styles.grid}>
                {SAMPLE_SCENES.map((s) => (
                  <Pressable
                    key={s.id}
                    testID={`sample-${s.id}`}
                    style={styles.sample}
                    onPress={() => {
                      setPhoto({ id: `m_${s.id}`, type: 'image', scene: s.id, width: 1600, height: 1000 });
                      setSheet(null);
                    }}
                  >
                    <View style={styles.sampleThumb}>
                      <Scene scene={s.id} />
                    </View>
                    <Text style={[type.caption, { marginTop: 4 }]}>{s.label}</Text>
                  </Pressable>
                ))}
              </View>
              <Button
                testID="pick-library"
                tone="secondary"
                icon="image"
                label="Choose from library"
                style={{ marginTop: space.lg }}
                onPress={async () => {
                  setSheet(null);
                  const picked = await pickFromLibrary();
                  if (picked) setPhoto(picked);
                }}
              />
            </>
          ) : (
            <>
              <Text style={[type.title, { marginBottom: space.sm }]}>Add a location</Text>
              {PLACES.map((p) => (
                <Pressable
                  key={p.label}
                  testID={`place-${p.label.split(',')[0].toLowerCase()}`}
                  style={styles.placeItem}
                  onPress={() => {
                    setPlace(p);
                    setSheet(null);
                  }}
                >
                  <Icon name="pin" size={18} color={palette.green800} />
                  <Text style={[type.body, { color: palette.graphite900 }]}>{p.label}</Text>
                </Pressable>
              ))}
            </>
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.card },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.line,
  },
  cancel: { fontSize: 16, color: palette.graphite500, fontWeight: '500' },
  author: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md },
  input: {
    minHeight: 130,
    fontSize: 17,
    lineHeight: 25,
    color: palette.graphite900,
    paddingTop: 0,
  },
  counter: { textAlign: 'right', marginBottom: space.md },
  photoWrap: { marginBottom: space.md },
  remove: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(23,28,31,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: space.md,
    borderRadius: 12,
    backgroundColor: palette.green50,
    marginBottom: space.md,
  },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.sm },
  action: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.card,
  },
  actionText: { fontSize: 15, fontWeight: '600', color: palette.green800 },
  note: {
    flexDirection: 'row',
    gap: 10,
    marginTop: space.xl,
    padding: space.md,
    borderRadius: 12,
    backgroundColor: palette.ground,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,22,19,0.45)' },
  sheet: {
    backgroundColor: palette.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.line,
    marginBottom: space.lg,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  sample: { width: '47.5%' },
  sampleThumb: { aspectRatio: 16 / 10, borderRadius: 12, overflow: 'hidden' },
  placeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.line,
  },
});
