import { Pressable, StyleSheet, Text, View } from 'react-native';
import { bestStreak, currentStreak, fromDayKey, type Habit, recentDays } from '../habits';
import type { Theme } from '../theme';

type Props = {
  habit: Habit;
  today: string;
  theme: Theme;
  onToggle: (day: string) => void;
  onEdit: () => void;
};

export function HabitCard({ habit, today, theme, onToggle, onEdit }: Props) {
  const doneToday = habit.completed.includes(today);
  const streak = currentStreak(habit.completed, today);
  const best = bestStreak(habit.completed);

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.header}>
        <Pressable
          onPress={onEdit}
          style={styles.details}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${habit.name}`}
        >
          <Text style={styles.emoji}>{habit.emoji}</Text>
          <View style={styles.titles}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
              {habit.name}
            </Text>
            <Text style={[styles.streak, { color: theme.muted }]}>
              {streak > 0 ? `🔥 ${streak} day streak` : 'No streak yet'}
              {best > 0 ? `  ·  Best ${best}` : ''}
            </Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => onToggle(today)}
          hitSlop={8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: doneToday }}
          accessibilityLabel={`${habit.name}, done today`}
          style={[
            styles.check,
            { borderColor: habit.color, backgroundColor: doneToday ? habit.color : 'transparent' },
          ]}
        >
          {doneToday && <Text style={styles.checkMark}>✓</Text>}
        </Pressable>
      </View>

      <View style={styles.week}>
        {recentDays(today, 7).map((day) => {
          const done = habit.completed.includes(day);
          const date = fromDayKey(day);
          return (
            <Pressable
              key={day}
              onPress={() => onToggle(day)}
              style={styles.day}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`${habit.name}, ${date.toDateString()}`}
            >
              <Text style={[styles.dayName, { color: theme.muted }]}>{'SMTWTFS'[date.getDay()]}</Text>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: done ? habit.color : theme.background,
                    borderColor: done || day === today ? habit.color : theme.border,
                  },
                ]}
              >
                <Text style={[styles.dayNumber, { color: done ? '#FFFFFF' : theme.muted }]}>
                  {date.getDate()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  emoji: { fontSize: 28 },
  titles: { flex: 1, gap: 3 },
  name: { fontSize: 17, fontWeight: '600' },
  streak: { fontSize: 13 },
  check: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  checkMark: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  week: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 5, paddingVertical: 2 },
  dayName: { fontSize: 11, fontWeight: '600' },
  dot: {
    width: 34, height: 34, borderRadius: 17, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  dayNumber: { fontSize: 13, fontWeight: '600' },
});
