import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { themedStyles } from '@/context/ThemeContext';
import { Sidebar } from './Sidebar';

/** On phones, the sidebar slides over the page from the left, with a close button in its top row. */
export function MenuDrawer({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          testID="menu-drawer"
          role="navigation"
          aria-label="Main"
          style={[styles.panel, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
          accessibilityViewIsModal
        >
          <Sidebar onNavigate={onClose} onClose={onClose} />
        </View>
        <Pressable testID="menu-backdrop" accessibilityRole="button" accessibilityLabel="Close menu" style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      flexDirection: 'row',
    },
    panel: {
      width: '85%',
      maxWidth: 320,
      height: '100%',
      backgroundColor: colors.surface,
    },
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
    },
  }),
);
