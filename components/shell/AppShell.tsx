import { usePathname } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/colors';
import { MenuDrawer } from './MenuDrawer';
import { useIsWide } from './nav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

/**
 * Every screen's frame: the menu bar on top; on wide screens a sidebar for browsing on the left;
 * on phones the same links in a menu opened from the menu bar.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const wide = useIsWide();
  const pathname = usePathname();
  // The page the menu was opened on: it closes by itself on any navigation, including Back.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;

  return (
    <View style={styles.app}>
      <TopBar onOpenMenu={() => setMenuOpenOn(pathname)} />
      <View style={styles.body}>
        {wide ? (
          <View testID="sidebar" style={styles.sidebar}>
            <ScrollView contentContainerStyle={styles.sidebarContent}>
              <Sidebar />
            </ScrollView>
          </View>
        ) : null}
        <View style={styles.main}>{children}</View>
      </View>
      {!wide ? <MenuDrawer visible={menuOpen} onClose={() => setMenuOpenOn(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 260,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.divider,
    backgroundColor: colors.surface,
  },
  sidebarContent: {
    paddingVertical: 20,
    paddingHorizontal: 12,
  },
  main: {
    flex: 1,
  },
});
