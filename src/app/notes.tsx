import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { newId, useAppData } from '../AppData';
import { LoadState } from '../components/LoadState';
import { NoteEditor } from '../components/NoteEditor';
import { useTheme } from '../theme';

export default function NotesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { notes: store } = useAppData();
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);

  if (store.status !== 'ready') return <LoadState status={store.status} onRetry={store.reload} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={store.value}
        keyExtractor={(note) => note.id}
        contentContainerStyle={[styles.list, { paddingTop: insets.top + 20 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
              Notes
            </Text>
            {store.saveFailed && (
              <Text style={{ color: theme.danger }}>
                Your last change couldn&apos;t be saved. Check your phone&apos;s free storage.
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No notes yet</Text>
            <Text style={[styles.emptyHint, { color: theme.muted }]}>
              Jot down what helped, what got in the way, or anything on your mind.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setEditing({ id: item.id, text: item.text })}
            accessibilityRole="button"
            accessibilityHint="Opens the note"
            style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Text style={[styles.text, { color: theme.text }]} numberOfLines={4}>
              {item.text.trim()}
            </Text>
            <Text style={[styles.date, { color: theme.muted }]}>
              {new Date(item.updatedAt).toLocaleDateString(undefined, {
                weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
              })}
            </Text>
          </Pressable>
        )}
      />

      <Pressable
        onPress={() => setEditing({ id: newId(), text: '' })}
        accessibilityRole="button"
        style={[styles.add, { backgroundColor: theme.accent }]}
      >
        <Text style={styles.addText}>+ Add note</Text>
      </Pressable>

      {editing && (
        <NoteEditor
          initialText={editing.text}
          theme={theme}
          onChange={(text) => store.save(editing.id, text)}
          onDelete={() => {
            store.remove(editing.id);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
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
  header: { paddingHorizontal: 4, marginBottom: 4 },
  title: { fontSize: 34, fontWeight: '800' },
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 8 },
  text: { fontSize: 16, lineHeight: 23 },
  date: { fontSize: 13 },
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
