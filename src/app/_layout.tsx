import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppDataProvider } from '../AppData';
import { useTheme } from '../theme';

function tabIcon(name: ComponentProps<typeof Ionicons>['name']) {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    // The tint colors set below are always plain strings.
    return <Ionicons name={name} color={color as string} size={size - 3} />;
  }
  return TabIcon;
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <AppDataProvider>
        <StatusBar style="auto" />
        <AppTabs />
      </AppDataProvider>
    </SafeAreaProvider>
  );
}

function AppTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.link,
        tabBarInactiveTintColor: theme.muted,
        tabBarLabelStyle: { fontSize: 11, lineHeight: 14 },
        tabBarStyle: {
          // The default height cuts off the labels.
          height: 58 + insets.bottom,
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('checkmark-circle') }} />
      <Tabs.Screen name="notes" options={{ title: 'Notes', tabBarIcon: tabIcon('document-text') }} />
      <Tabs.Screen name="summary" options={{ title: 'Summary', tabBarIcon: tabIcon('stats-chart') }} />
    </Tabs>
  );
}
