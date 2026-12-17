import { Redirect, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InlineMessage } from '@/components/ui/InlineMessage';
import { LaunchScreen } from '@/components/ui/LaunchScreen';
import { useApp } from '@/context/AppContext';
import { colors, spacing } from '@/lib/theme';

export default function AppLayout() {
  const { session, isLoading, loadError, refresh } = useApp();
  const insets = useSafeAreaInsets();

  if (isLoading) return <LaunchScreen />;
  if (!session) return <Redirect href="/" />;

  return (
    <View style={styles.root}>
      {loadError ? (
        <View style={[styles.banner, { paddingTop: insets.top + spacing.sm }]}>
          <InlineMessage
            tone="warning"
            message={loadError}
            actionLabel="Try again"
            onAction={() => {
              refresh();
            }}
          />
        </View>
      ) : null}
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  banner: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bg,
  },
});
