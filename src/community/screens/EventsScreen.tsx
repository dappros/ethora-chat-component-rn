import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDemoCommand } from '../demoBus';
import { eventDay, eventWhen } from '../format';
import {
  eventAvailability,
  eventCities,
  myRegistration,
  selectEvents,
} from '../selectors';
import { communityStore } from '../store';
import { palette, radius, shadow, space, type } from '../theme';
import type { CommunityEvent, CommunityState } from '../types';
import { useCommunityState } from '../useCommunity';
import { Icon } from '../ui/Icon';
import { Badge, Button, Chip, EmptyState, MediaView } from '../ui/primitives';
import { ScreenHeader } from '../ui/ScreenHeader';

const EventCard: React.FC<{ event: CommunityEvent; state: CommunityState }> = ({
  event,
  state,
}) => {
  const availability = eventAvailability(event);
  const reg = myRegistration(state, event.id);
  const busy = state.pendingRegistrations.includes(event.id);
  const { day, month } = eventDay(event.startsAt);
  const left = event.capacity - event.registeredCount;
  const fill = Math.min(1, event.registeredCount / event.capacity);

  let cta: React.ReactNode;
  if (reg) {
    cta = (
      <View style={styles.ctaRow}>
        <Badge
          label={reg.status === 'waitlisted' ? 'On the waitlist' : 'You are registered'}
          tone={reg.status === 'waitlisted' ? 'amber' : 'green'}
          icon="check"
        />
        <Button
          testID={`cancel-${event.id}`}
          label="Cancel"
          tone="ghost"
          compact
          onPress={() => communityStore.cancelRegistration(event.id)}
        />
      </View>
    );
  } else if (availability === 'sold_out') {
    cta = (
      <Button
        testID={`waitlist-${event.id}`}
        label="Join waitlist"
        tone="secondary"
        loading={busy}
        onPress={() => communityStore.registerForEvent(event.id)}
      />
    );
  } else {
    cta = (
      <Button
        testID={`register-${event.id}`}
        label="Register"
        loading={busy}
        onPress={() => communityStore.registerForEvent(event.id)}
      />
    );
  }

  return (
    <View style={[styles.card, shadow]} testID={`event-${event.id}`}>
      <View>
        <MediaView
          item={{ id: event.id, type: 'image', scene: event.scene, width: 16, height: 6 }}
          aspectRatio={16 / 6.4}
        />
        <View style={styles.date}>
          <Text style={styles.dateDay}>{day}</Text>
          <Text style={styles.dateMonth}>{month}</Text>
        </View>
        <View style={styles.status}>
          <Badge
            label={availability === 'open' ? 'Registration open' : 'Sold out'}
            tone={availability === 'open' ? 'green' : 'red'}
          />
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={type.title}>{event.title}</Text>
        <Text style={[type.body, { marginTop: 4 }]} numberOfLines={2}>
          {event.description}
        </Text>
        <View style={styles.meta}>
          <Icon name="clock" size={15} color={palette.graphite500} />
          <Text style={type.caption}>{eventWhen(event.startsAt, event.endsAt)}</Text>
        </View>
        <View style={styles.meta}>
          <Icon name="pin" size={15} color={palette.graphite500} />
          <Text style={type.caption}>{`${event.venue}, ${event.city}`}</Text>
        </View>
        <View style={styles.capacity}>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${fill * 100}%`,
                  backgroundColor: availability === 'open' ? palette.green600 : palette.red,
                },
              ]}
            />
          </View>
          <Text style={type.caption}>
            {availability === 'open'
              ? `${left} of ${event.capacity} spots left`
              : `All ${event.capacity} spots taken`}
          </Text>
        </View>
        <View style={{ marginTop: space.lg }}>{cta}</View>
      </View>
    </View>
  );
};

export const EventsScreen: React.FC = () => {
  const state = useCommunityState();
  const [city, setCity] = useState<string | null>(null);
  const cities = useMemo(() => eventCities(state), [state]);
  const events = useMemo(() => selectEvents(state, city), [state, city]);
  useDemoCommand((c) => {
    if (c.type === 'events.city') setCity(c.payload);
  });

  return (
    <View style={styles.root}>
      <ScreenHeader title="Events" subtitle="Meet other drivers in person" />
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <Chip testID="city-all" label="All cities" active={city === null} onPress={() => setCity(null)} />
          {cities.map((c) => (
            <Chip
              key={c}
              testID={`city-${c}`}
              label={c}
              active={city === c}
              onPress={() => setCity(c)}
            />
          ))}
        </ScrollView>
      </View>
      <FlatList
        testID="events-list"
        data={events}
        keyExtractor={(e) => e.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: space.md, paddingBottom: space.xxl }}
        ListEmptyComponent={
          <EmptyState
            icon="calendar"
            title={city ? `No events in ${city}` : 'No events yet'}
            body="New meetups are added regularly. Check another city or come back soon."
            action={city ? { label: 'Show all cities', onPress: () => setCity(null) } : undefined}
          />
        }
        renderItem={({ item }) => <EventCard event={item} state={state} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ground },
  chips: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.xs },
  card: {
    backgroundColor: palette.card,
    borderRadius: radius.lg,
    marginHorizontal: space.lg,
    marginBottom: space.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
  },
  cardBody: { padding: space.lg },
  date: {
    position: 'absolute',
    left: space.md,
    bottom: -18,
    width: 54,
    height: 56,
    borderRadius: 12,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  dateDay: { fontSize: 20, fontWeight: '700', color: palette.graphite900, lineHeight: 24 },
  dateMonth: { fontSize: 11, fontWeight: '700', color: palette.green800, letterSpacing: 0.8 },
  status: { position: 'absolute', top: space.md, right: space.md },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  capacity: { marginTop: space.md, gap: 6 },
  track: { height: 5, borderRadius: 3, backgroundColor: palette.ground, overflow: 'hidden' },
  fill: { height: 5, borderRadius: 3 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
