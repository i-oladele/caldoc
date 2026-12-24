import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { headingLevel } from '@/components/ui/webProps';
import { themedStyles } from '@/context/ThemeContext';

/** Shown for a link to a page or calculator that doesn't exist, with a way back to the list. */
export function NotFound({ title, message }: { title: string; message: string }) {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title }} />
      <Text style={styles.title} accessibilityRole="header" {...headingLevel(1)}>{title}</Text>
      <Text style={styles.body}>{message}</Text>
      <Link href="/" style={styles.link}>Go to all calculators</Link>
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 22,
      color: colors.text,
      fontFamily: 'DMSans_700Bold',
      marginBottom: 8,
      textAlign: 'center',
    },
    body: {
      fontSize: 16,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
      textAlign: 'center',
      marginBottom: 20,
    },
    link: {
      fontSize: 16,
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
      paddingVertical: 12,
    },
  }),
);
