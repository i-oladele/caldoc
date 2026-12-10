import { Link, usePathname } from 'expo-router';
import { Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { DONATE_URL } from '@/constants/links';
import { useAuth } from '@/context/AuthContext';
import { isActive, NAV_ITEMS } from './nav';
import { Sidebar } from './Sidebar';

/** The phone menu: the main sections, the account, and the same browsing links as the sidebar. */
export function MenuDrawer({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { user } = useAuth();
  const donateUrl = Platform.OS === 'web' ? DONATE_URL : null;

  const items = [...NAV_ITEMS, { key: 'account', label: user ? 'Your account' : 'Sign in or create an account', href: '/account' } as const];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable testID="menu-backdrop" accessibilityLabel="Close menu" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View testID="menu-drawer" style={[styles.panel, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.headerText} accessibilityRole="header">
              Menu
            </Text>
            <Pressable testID="menu-close" accessibilityRole="button" accessibilityLabel="Close menu" onPress={onClose} hitSlop={8} style={styles.close}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.nav}>
              {items.map(item => {
                const active = isActive(pathname, item.href);
                return (
                  <Link key={item.key} href={item.href} onPress={onClose} asChild>
                    <Pressable testID={`nav-${item.key}`} accessibilityRole="link" accessibilityState={{ selected: active }}>
                      <View style={[styles.navLink, active && styles.navLinkActive]}>
                        <Text style={[styles.navText, active && styles.navTextActive]}>{item.label}</Text>
                      </View>
                    </Pressable>
                  </Link>
                );
              })}
              {donateUrl ? (
                <Pressable testID="donate-button" accessibilityRole="link" onPress={() => Linking.openURL(donateUrl)} style={styles.navLink}>
                  <Text style={styles.navText}>Donate</Text>
                </Pressable>
              ) : null}
            </View>
            <Sidebar onNavigate={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  panel: {
    width: '85%',
    maxWidth: 340,
    height: '100%',
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  headerText: {
    fontSize: 18,
    color: colors.text,
    fontFamily: 'DMSans_700Bold',
  },
  close: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 30,
    lineHeight: 32,
    color: colors.textSecondary,
  },
  content: {
    paddingHorizontal: 8,
    paddingBottom: 32,
  },
  nav: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
    paddingBottom: 12,
    marginBottom: 16,
  },
  navLink: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 6,
  },
  navLinkActive: {
    backgroundColor: colors.primaryTint,
  },
  navText: {
    fontSize: 17,
    color: colors.text,
    fontFamily: 'DMSans_500Medium',
  },
  navTextActive: {
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
});
