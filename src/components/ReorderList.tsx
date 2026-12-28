import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Habit } from '../habits';
import type { Theme } from '../theme';

const ROW_HEIGHT = 64;

type Props = {
  habits: Habit[];
  theme: Theme;
  onMove: (from: number, to: number) => void;
};

type Drag = { from: number; startY: number; offset: number };

/** Compact rows that can be dragged by their handle. */
export function ReorderList({ habits, theme, onMove }: Props) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const clamp = (index: number) => Math.max(0, Math.min(habits.length - 1, index));
  const target = drag ? clamp(drag.from + Math.round(drag.offset / ROW_HEIGHT)) : -1;

  const shiftFor = (index: number) => {
    if (!drag) return 0;
    if (index === drag.from) return drag.offset;
    if (index > drag.from && index <= target) return -ROW_HEIGHT;
    if (index < drag.from && index >= target) return ROW_HEIGHT;
    return 0;
  };
  const drop = () => {
    if (drag && target !== drag.from) onMove(drag.from, target);
    setDrag(null);
  };

  return (
    <ScrollView scrollEnabled={!drag} contentContainerStyle={styles.list}>
      {habits.map((habit, index) => (
        <View
          key={habit.id}
          style={[
            styles.row,
            { transform: [{ translateY: shiftFor(index) }], zIndex: drag?.from === index ? 1 : 0 },
          ]}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.card,
                borderColor: drag?.from === index ? theme.accent : theme.border,
              },
            ]}
          >
            <Text style={styles.emoji}>{habit.emoji}</Text>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {habit.name}
            </Text>
            <View
              style={styles.handle}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={`Move ${habit.name}`}
              accessibilityValue={{ text: `Position ${index + 1} of ${habits.length}` }}
              accessibilityActions={[
                { name: 'increment', label: 'Move up' },
                { name: 'decrement', label: 'Move down' },
              ]}
              onAccessibilityAction={({ nativeEvent }) => {
                const to = clamp(index + (nativeEvent.actionName === 'increment' ? -1 : 1));
                if (to !== index) onMove(index, to);
              }}
              onStartShouldSetResponder={() => true}
              onResponderTerminationRequest={() => false}
              onResponderGrant={({ nativeEvent }) => {
                setDrag({ from: index, startY: nativeEvent.pageY, offset: 0 });
                // Stops the native scroll view from taking over the touch.
                return true;
              }}
              onResponderMove={({ nativeEvent }) => {
                const { pageY } = nativeEvent;
                setDrag((d) => d && { ...d, offset: pageY - d.startY });
              }}
              onResponderRelease={drop}
              onResponderTerminate={() => setDrag(null)}
            >
              <Ionicons name="reorder-three" size={28} color={theme.muted} />
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 24, width: '100%', maxWidth: 640, alignSelf: 'center' },
  row: { height: ROW_HEIGHT, paddingVertical: 4 },
  card: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 14, borderWidth: 1, paddingLeft: 14,
  },
  emoji: { fontSize: 22 },
  name: { flex: 1, fontSize: 16, fontWeight: '600' },
  handle: { width: 56, height: '100%', alignItems: 'center', justifyContent: 'center' },
});
