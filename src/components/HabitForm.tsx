import { useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Habit, HabitDetails } from '../habits';
import { HABIT_COLORS, HABIT_EMOJIS, type Theme } from '../theme';

type Props = {
  /** The habit being edited, or null when adding a new one. */
  habit: Habit | null;
  theme: Theme;
  onSave: (details: HabitDetails) => void;
  onDelete: () => void;
  onClose: () => void;
};

export function HabitForm({ habit, theme, onSave, onDelete, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(habit?.name ?? '');
  const [emoji, setEmoji] = useState(habit?.emoji ?? HABIT_EMOJIS[0]);
  const [color, setColor] = useState(habit?.color ?? HABIT_COLORS[0].hex);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const trimmed = name.trim();
  const save = () => {
    if (trimmed) onSave({ name: trimmed, emoji, color });
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={[styles.overlay, { paddingTop: insets.top }]}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close form" />
        <View style={[styles.sheet, { backgroundColor: theme.card }]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}
          >
            <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
              {habit ? 'Edit habit' : 'New habit'}
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              onSubmitEditing={save}
              autoFocus={!habit}
              placeholder="e.g. Drink water"
              placeholderTextColor={theme.muted}
              maxLength={60}
              returnKeyType="done"
              accessibilityLabel="Habit name"
              style={[
                styles.input,
                { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
              ]}
            />

            <Text style={[styles.label, { color: theme.muted }]}>Icon: {emoji}</Text>
            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              style={styles.icons}
              contentContainerStyle={styles.options}
            >
              {HABIT_EMOJIS.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setEmoji(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: option === emoji }}
                  accessibilityLabel={`Icon ${option}`}
                  style={[
                    styles.option,
                    {
                      backgroundColor: theme.background,
                      borderColor: option === emoji ? color : 'transparent',
                    },
                  ]}
                >
                  <Text style={styles.optionEmoji}>{option}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={[styles.label, { color: theme.muted }]}>Color</Text>
            <View style={styles.options}>
              {HABIT_COLORS.map((option) => (
                <Pressable
                  key={option.hex}
                  onPress={() => setColor(option.hex)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: option.hex === color }}
                  accessibilityLabel={option.name}
                  style={[
                    styles.option,
                    { borderColor: option.hex === color ? theme.text : 'transparent' },
                  ]}
                >
                  <View style={[styles.swatch, { backgroundColor: option.hex }]} />
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={save}
              disabled={!trimmed}
              accessibilityRole="button"
              accessibilityState={{ disabled: !trimmed }}
              style={[styles.button, { backgroundColor: theme.accent, opacity: trimmed ? 1 : 0.4 }]}
            >
              <Text style={styles.buttonText}>{habit ? 'Save changes' : 'Add habit'}</Text>
            </Pressable>
            {habit && (
              <Pressable
                onPress={() => (confirmingDelete ? onDelete() : setConfirmingDelete(true))}
                accessibilityRole="button"
                style={styles.textButton}
              >
                <Text style={[styles.textButtonLabel, { color: theme.danger }]}>
                  {confirmingDelete ? 'Tap again to delete habit and history' : 'Delete habit'}
                </Text>
              </Pressable>
            )}
            <Pressable onPress={onClose} accessibilityRole="button" style={styles.textButton}>
              <Text style={[styles.textButtonLabel, { color: theme.muted }]}>Cancel</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, flexShrink: 1 },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 17 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // Three and a half rows, so it is clear there are more to scroll to.
  icons: { maxHeight: 185, flexGrow: 0 },
  option: {
    width: 46, height: 46, borderRadius: 14, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  optionEmoji: { fontSize: 22 },
  swatch: { width: 32, height: 32, borderRadius: 10 },
  button: { borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  textButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  textButtonLabel: { fontSize: 16, fontWeight: '500' },
});
