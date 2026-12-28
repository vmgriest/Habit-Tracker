import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Theme } from '../theme';

type Props = {
  initialText: string;
  theme: Theme;
  /** Called on every edit, so nothing is lost if the app closes. */
  onChange: (text: string) => void;
  onDelete: () => void;
  onClose: () => void;
};

export function NoteEditor({ initialText, theme, onChange, onDelete, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(initialText);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // An empty note isn't worth keeping.
  const close = () => (text.trim() ? onClose() : onDelete());

  return (
    <Modal animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          styles.screen,
          { backgroundColor: theme.background, paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <View style={styles.bar}>
          <Pressable
            onPress={() => (confirmingDelete ? onDelete() : setConfirmingDelete(true))}
            accessibilityRole="button"
            style={styles.barButton}
          >
            <Text style={[styles.barText, { color: theme.danger }]}>
              {confirmingDelete ? 'Tap again to delete' : 'Delete note'}
            </Text>
          </Pressable>
          <Pressable onPress={close} accessibilityRole="button" style={styles.barButton}>
            <Text style={[styles.barText, styles.done, { color: theme.link }]}>Done</Text>
          </Pressable>
        </View>
        <TextInput
          value={text}
          onChangeText={(next) => {
            setText(next);
            onChange(next);
          }}
          multiline
          autoFocus={!initialText}
          placeholder="Write anything: how today went, ideas, what helped..."
          placeholderTextColor={theme.muted}
          accessibilityLabel="Note text"
          style={[styles.input, { color: theme.text }]}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
  barButton: { minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' },
  barText: { fontSize: 17 },
  done: { fontWeight: '700' },
  input: { flex: 1, paddingHorizontal: 20, paddingVertical: 12, fontSize: 17, lineHeight: 25, textAlignVertical: 'top' },
});
