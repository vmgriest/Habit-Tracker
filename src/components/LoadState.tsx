import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import type { LoadStatus } from '../usePersisted';

/** Shown in place of a screen until its data is ready. */
export function LoadState({ status, onRetry }: { status: LoadStatus; onRetry: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {status === 'loading' ? (
        <ActivityIndicator color={theme.accent} />
      ) : (
        <>
          <Text style={[styles.message, { color: theme.text }]}>
            Your data couldn&apos;t be loaded. What you saved has not been changed.
          </Text>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            style={[styles.retry, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 },
  message: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  retry: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 24 },
  retryText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
});
