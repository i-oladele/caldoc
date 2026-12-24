import { router, usePathname } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CaretLeftIcon, ListIcon } from '@/components/icons';
import { themedStyles, useColors } from '@/context/ThemeContext';
import { MenuDrawer } from './MenuDrawer';
import { useIsWide } from './nav';
import { Sidebar } from './Sidebar';

/** Phones: a menu button, and a back button on inner pages. No bar, so the page keeps the space. */
function PhoneControls({ onOpenMenu }: { onOpenMenu: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  // With no history, e.g. after opening a link straight to a calculator, Back goes home.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={[styles.controls, { paddingTop: insets.top + 6 }]}>
      <Pressable
        testID="menu-button"
        accessibilityRole="button"
        accessibilityLabel="Menu"
        onPress={onOpenMenu}
        hitSlop={6}
        style={styles.controlButton}
      >
        <ListIcon size={26} color={colors.text} />
      </Pressable>
      {pathname !== '/' ? (
        <Pressable
          testID="back-button"
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={goBack}
          hitSlop={6}
          style={styles.controlButton}
        >
          <CaretLeftIcon size={24} color={colors.primary} weight="bold" />
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Every screen's frame. Wide screens: the sidebar on the left (logo, favourites, recent, and links
 * to Feedback, About and the account) and the page beside it. Phones: the page, with the sidebar
 * opened from a menu button.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  // The page the menu was opened on: it closes by itself on any navigation, including Back.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);

  if (wide) {
    return (
      <View style={styles.wide}>
        <View testID="sidebar" role="navigation" aria-label="Main" style={[styles.sidebar, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <Sidebar />
        </View>
        <View role="main" style={styles.main}>{children}</View>
      </View>
    );
  }

  return (
    <View style={styles.narrow}>
      <PhoneControls onOpenMenu={() => setMenuOpenOn(pathname)} />
      <View role="main" style={styles.main}>{children}</View>
      <MenuDrawer visible={menuOpenOn === pathname} onClose={() => setMenuOpenOn(null)} />
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    wide: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: colors.surface,
    },
    narrow: {
      flex: 1,
      backgroundColor: colors.surface,
    },
    sidebar: {
      width: 272,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: colors.divider,
      backgroundColor: colors.sidebar,
    },
    main: {
      flex: 1,
    },
    controls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingBottom: 2,
      backgroundColor: colors.surface,
    },
    controlButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
