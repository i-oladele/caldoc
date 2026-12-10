import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

/** Shown for a link to a page or calculator that doesn't exist, with a way back to the list. */
export function NotFound({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title }} />
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      <Text style={styles.body}>{message}</Text>
      <Link href="/" style={styles.link}>Go to all calculators</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 22,
    color: '#1A1A1A',
    fontFamily: 'DMSans_700Bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    color: '#666666',
    fontFamily: 'DMSans_400Regular',
    textAlign: 'center',
    marginBottom: 20,
  },
  link: {
    fontSize: 16,
    color: '#3D50B5',
    fontFamily: 'DMSans_600SemiBold',
    paddingVertical: 12,
  },
});
