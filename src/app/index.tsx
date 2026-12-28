import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../AppData';
import { HabitCard } from '../components/HabitCard';
import { HabitForm } from '../components/HabitForm';
import { LoadState } from '../components/LoadState';
import { ReorderList } from '../components/ReorderList';
import { addDays, fromDayKey, type Habit } from '../habits';
import { summarizeWeek, weekStart } from '../summary';
import { useTheme } from '../theme';

type FormState = { habit: Habit | null } | null;

export default function TodayScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { today, habits: store, seenWeek, setSummaryWeek } = useAppData();
  const [form, setForm] = useState<FormState>(null);
  const [reordering, setReordering] = useState(false);

  if (store.status !== 'ready') return <LoadState status={store.status} onRetry={store.reload} />;

  const habits = store.value;
  const doneCount = habits.filter((h) => h.completed.includes(today)).length;
  const progress = habits.length ? doneCount / habits.length : 0;
  const dateLabel = fromDayKey(today).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  if (reordering) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 20 }]}>
        <View style={[styles.titleRow, styles.reorderHeader]}>
          <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
            Reorder
          </Text>
          <Pressable onPress={() => setReordering(false)} accessibilityRole="button" style={styles.link}>
            <Text style={[styles.linkText, { color: theme.link }]}>Done</Text>
          </Pressable>
        </View>
        <Text style={[styles.summary, styles.reorderHint, { color: theme.muted }]}>
          Drag the handles to change the order.
        </Text>
        <ReorderList habits={habits} theme={theme} onMove={store.move} />
      </View>
    );
  }

  const lastWeek = summarizeWeek(habits, addDays(weekStart(today), -7), today);
  const reviewReady = seenWeek.ready && lastWeek.rows.length > 0 && seenWeek.value < lastWeek.start;

  return (
    <View style={styles.screen}>
      <FlatList
        data={habits}
        keyExtractor={(h) => h.id}
        contentContainerStyle={[styles.list, { paddingTop: insets.top + 20 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.date, { color: theme.muted }]}>{dateLabel}</Text>
            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
                Today
              </Text>
              {habits.length > 1 && (
                <Pressable onPress={() => setReordering(true)} accessibilityRole="button" style={styles.link}>
                  <Text style={[styles.linkText, { color: theme.link }]}>Reorder</Text>
                </Pressable>
              )}
            </View>
            {habits.length > 0 && (
              <>
                <Text style={[styles.summary, { color: theme.muted }]}>
                  {progress === 1 ? 'All done. Nice work!' : `${doneCount} of ${habits.length} done`}
                </Text>
                <View style={[styles.track, { backgroundColor: theme.border }]}>
                  <View
                    style={[styles.fill, { backgroundColor: theme.accent, width: `${progress * 100}%` }]}
                  />
                </View>
              </>
            )}
            {store.saveFailed && (
              <Text style={{ color: theme.danger }}>
                Your last change couldn&apos;t be saved. Check your phone&apos;s free storage.
              </Text>
            )}
            {reviewReady && (
              <View style={[styles.review, { backgroundColor: theme.card, borderColor: theme.accent }]}>
                <Text style={[styles.reviewTitle, { color: theme.text }]}>Your weekly summary is ready</Text>
                <Text style={[styles.summary, { color: theme.muted }]}>
                  You completed {lastWeek.percent}% of your habits last week.
                </Text>
                <View style={styles.reviewActions}>
                  <Pressable
                    onPress={() => {
                      seenWeek.set(lastWeek.start);
                      setSummaryWeek(lastWeek.start);
                      router.navigate('/summary');
                    }}
                    accessibilityRole="button"
                    style={styles.link}
                  >
                    <Text style={[styles.linkText, { color: theme.link }]}>See how you did</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => seenWeek.set(lastWeek.start)}
                    accessibilityRole="button"
                    style={styles.link}
                  >
                    <Text style={[styles.linkText, { color: theme.muted }]}>Dismiss</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No habits yet</Text>
            <Text style={[styles.emptyHint, { color: theme.muted }]}>
              Start small: add one thing you&apos;d like to do every day.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            today={today}
            theme={theme}
            onToggle={(day) => store.toggle(item.id, day)}
            onEdit={() => setForm({ habit: item })}
          />
        )}
      />

      <Pressable
        onPress={() => setForm({ habit: null })}
        accessibilityRole="button"
        style={[styles.add, { backgroundColor: theme.accent }]}
      >
        <Text style={styles.addText}>+ Add habit</Text>
      </Pressable>

      {form && (
        <HabitForm
          habit={form.habit}
          theme={theme}
          onClose={() => setForm(null)}
          onSave={(details) => {
            if (form.habit) store.update(form.habit.id, details);
            else store.add(details);
            setForm(null);
          }}
          onDelete={() => {
            if (form.habit) store.remove(form.habit.id);
            setForm(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: {
    paddingHorizontal: 16, paddingBottom: 96, gap: 12,
    width: '100%', maxWidth: 640, alignSelf: 'center',
  },
  header: { gap: 6, marginBottom: 8, paddingHorizontal: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reorderHeader: { paddingHorizontal: 20, width: '100%', maxWidth: 640, alignSelf: 'center' },
  reorderHint: { paddingHorizontal: 20, paddingBottom: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  date: { fontSize: 15, fontWeight: '500' },
  title: { fontSize: 34, fontWeight: '800' },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { fontSize: 16, fontWeight: '600' },
  summary: { fontSize: 15 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', borderRadius: 4 },
  review: { borderWidth: 1, borderRadius: 18, padding: 16, paddingBottom: 6, gap: 4, marginTop: 10 },
  reviewTitle: { fontSize: 17, fontWeight: '700' },
  reviewActions: { flexDirection: 'row', gap: 24 },
  empty: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 24, gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyHint: { fontSize: 15, textAlign: 'center' },
  add: {
    position: 'absolute', bottom: 16, alignSelf: 'center', borderRadius: 28,
    paddingVertical: 16, paddingHorizontal: 28,
  },
  addText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
});
