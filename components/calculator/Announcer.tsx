import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text } from 'react-native';

import { web } from '@/components/ui/webProps';

const PAUSE_MS = 700;

/**
 * Reads the result or problem out to screen reader users on the web, once typing pauses. It is
 * always on the page because browsers only announce changes inside an existing live region. The
 * native apps use AccessibilityInfo and the result card itself.
 */
export function Announcer({ message }: { message: string }) {
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const timer = setTimeout(() => setAnnounced(message), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  if (Platform.OS !== 'web') return null;
  return (
    <Text {...web({ role: 'status', 'aria-live': 'polite' })} testID="announcer" style={styles.hidden}>
      {announced}
    </Text>
  );
}

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
});
