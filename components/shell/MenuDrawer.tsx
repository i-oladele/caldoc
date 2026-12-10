import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { Sidebar } from './Sidebar';

/** On phones, the sidebar slides over the page from the left, with a close button in its top row. */
export function MenuDrawer({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          testID="menu-drawer"
          style={[styles.panel, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
          accessibilityViewIsModal
        >
          <Sidebar onNavigate={onClose} onClose={onClose} />
        </View>
        <Pressable testID="menu-backdrop" accessibilityLabel="Close menu" style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
});
