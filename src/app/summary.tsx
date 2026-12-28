import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../AppData';
import { LoadState } from '../components/LoadState';
import { addDays, fromDayKey } from '../habits';
import { habitStart, headline, summarizeWeek, weekStart } from '../summary';
import { type Theme, useTheme } from '../theme';

const shortDate = (day: string) =>
  fromDayKey(day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export default function SummaryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { today, habits: store, summaryWeek, setSummaryWeek } = useAppData();

  if (store.status !== 'ready') return <LoadState status={store.status} onRetry={store.reload} />;

  const habits = store.value;
  const thisWeek = weekStart(today);
  const week = summaryWeek ?? thisWeek;
  const firstWeek = habits.map((h) => weekStart(habitStart(h))).reduce((a, b) => (a < b ? a : b), thisWeek);
  const current = summarizeWeek(habits, week, today);
  const previous = summarizeWeek(habits, addDays(week, -7), today);
  const change = current.percent - previous.percent;

  const goTo = (start: string) => setSummaryWeek(start === thisWeek ? null : start);

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}>
      <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
        Summary
      </Text>

      <View style={styles.weekNav}>
        <NavButton
          icon="chevron-back" label="Previous week" theme={theme}
          disabled={week <= firstWeek} onPress={() => goTo(addDays(week, -7))}
        />
        <View style={styles.weekLabel}>
          <Text style={[styles.weekTitle, { color: theme.text }]}>
            {week === thisWeek ? 'This week' : week === addDays(thisWeek, -7) ? 'Last week' : 'Week of'}
          </Text>
          <Text style={{ color: theme.muted }}>
            {shortDate(current.start)} – {shortDate(current.end)}
          </Text>
        </View>
        <NavButton
          icon="chevron-forward" label="Next week" theme={theme}
          disabled={week >= thisWeek} onPress={() => goTo(addDays(week, 7))}
        />
      </View>

      {current.rows.length === 0 ? (
        <Text style={[styles.body, styles.center, { color: theme.muted }]}>
          {habits.length ? 'No habits to show for this week.' : 'Add a habit on the Today tab to start your first week.'}
        </Text>
      ) : (
        <>
          <Card theme={theme}>
            <Text style={[styles.percent, { color: theme.text }]}>{current.percent}%</Text>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              {current.finished ? headline(current.percent) : 'So far this week'}
            </Text>
            <Text style={[styles.body, { color: theme.muted }]}>
              {current.done} of {current.possible} check-ins done
              {current.finished && previous.possible > 0 && change !== 0
                ? `, ${Math.abs(change)} points ${change > 0 ? 'up on' : 'down from'} the week before`
                : ''}
              .
            </Text>
          </Card>

          {current.finished ? (
            <>
              <Card theme={theme}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>What to work on</Text>
                {current.workOn.length === 0 ? (
                  <Text style={[styles.body, { color: theme.muted }]}>
                    Nothing fell behind. Keep going, or add a new habit if you want more of a challenge.
                  </Text>
                ) : (
                  current.workOn.map(({ habit, done, possible, tip }) => (
                    <View key={habit.id} style={styles.tip}>
                      <Text style={[styles.habitName, { color: theme.text }]}>
                        {habit.emoji} {habit.name} ({done} of {possible} days)
                      </Text>
                      <Text style={[styles.body, { color: theme.muted }]}>{tip}</Text>
                    </View>
                  ))
                )}
              </Card>
              {current.wins.length > 0 && (
                <Card theme={theme}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>What went well</Text>
                  {current.wins.map(({ habit }) => (
                    <Text key={habit.id} style={[styles.habitName, { color: theme.text }]}>
                      {habit.emoji} {habit.name}
                    </Text>
                  ))}
                </Card>
              )}
            </>
          ) : (
            <Text style={[styles.body, styles.center, { color: theme.muted }]}>
              Your full summary, with what to work on, will be ready on Monday.
            </Text>
          )}

          <Card theme={theme}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Each habit</Text>
            {current.rows.map(({ habit, done, possible }) => (
              <View key={habit.id} style={styles.habit}>
                <View style={styles.habitRow}>
                  <Text style={[styles.habitName, styles.grow, { color: theme.text }]} numberOfLines={1}>
                    {habit.emoji} {habit.name}
                  </Text>
                  <Text style={[styles.body, { color: theme.muted }]}>
                    {done} of {possible} {possible === 1 ? 'day' : 'days'}
                  </Text>
                </View>
                <View style={[styles.track, { backgroundColor: theme.border }]}>
                  <View
                    style={[styles.fill, { backgroundColor: habit.color, width: `${(done / possible) * 100}%` }]}
                  />
                </View>
              </View>
            ))}
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function Card({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>{children}</View>
  );
}

type NavButtonProps = {
  icon: 'chevron-back' | 'chevron-forward';
  label: string;
  theme: Theme;
  disabled: boolean;
  onPress: () => void;
};

function NavButton({ icon, label, theme, disabled, onPress }: NavButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[styles.navButton, { opacity: disabled ? 0.25 : 1 }]}
    >
      <Ionicons name={icon} size={24} color={theme.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16, paddingBottom: 32, gap: 12,
    width: '100%', maxWidth: 640, alignSelf: 'center',
  },
  title: { fontSize: 34, fontWeight: '800', paddingHorizontal: 4 },
  weekNav: { flexDirection: 'row', alignItems: 'center' },
  weekLabel: { flex: 1, alignItems: 'center', gap: 2 },
  weekTitle: { fontSize: 17, fontWeight: '700' },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 10 },
  percent: { fontSize: 48, fontWeight: '800' },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21 },
  center: { textAlign: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  tip: { gap: 2 },
  habit: { gap: 6 },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  habitName: { fontSize: 16, fontWeight: '600' },
  grow: { flex: 1 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
