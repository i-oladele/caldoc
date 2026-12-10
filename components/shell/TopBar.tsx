import { Link, router, usePathname } from 'expo-router';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Logo from '@/assets/svg/logo.svg';
import { colors } from '@/constants/colors';
import { isHovered } from '@/components/ui';
import { DONATE_URL } from '@/constants/links';
import { useAuth } from '@/context/AuthContext';
import { isActive, NAV_ITEMS, useIsWide } from './nav';

function MenuIcon() {
  return (
    <View style={styles.menuIcon}>
      <View style={styles.menuBar} />
      <View style={styles.menuBar} />
      <View style={styles.menuBar} />
    </View>
  );
}

function BackIcon() {
  return <View style={styles.backIcon} />;
}

/** The signed-in user's initial, or "Sign in". */
export function AccountButton({ onNavigate, testID = 'nav-account' }: { onNavigate?: () => void; testID?: string }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const active = isActive(pathname, '/account');
  return (
    <Link href="/account" onPress={onNavigate} asChild>
      <Pressable
        testID={testID}
        accessibilityRole="link"
        accessibilityLabel={user ? `Account: ${user.profile.name}` : 'Sign in'}
        style={styles.outer}
      >
        {state => (
          <View style={[styles.account, isHovered(state) && styles.navLinkHover, active && styles.navLinkActive]}>
            {user ? (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{(user.profile.name.trim()[0] ?? '?').toUpperCase()}</Text>
              </View>
            ) : (
              <Text style={[styles.navLinkText, styles.signIn]}>Sign in</Text>
            )}
          </View>
        )}
      </Pressable>
    </Link>
  );
}

/** The menu bar at the top of every screen. */
export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  const pathname = usePathname();
  const donateUrl = Platform.OS === 'web' ? DONATE_URL : null;
  // Phones get a back button away from the home screen (the web also has the browser's). With no
  // history, e.g. after opening a link straight to a calculator, it goes to the home screen.
  const showBack = !wide && pathname !== '/';
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <View style={styles.left}>
          {showBack ? (
            <Pressable
              testID="back-button"
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={goBack}
              hitSlop={8}
              style={styles.iconButton}
            >
              <BackIcon />
            </Pressable>
          ) : null}
          <Link href="/" asChild>
            <Pressable testID="home-link" accessibilityRole="link" accessibilityLabel="CalDoc home" style={styles.brand}>
              <Logo width={30} height={30} />
              <Text style={styles.brandText}>Caldoc</Text>
            </Pressable>
          </Link>
        </View>

        {wide ? (
          <View style={styles.nav} accessibilityRole="menubar">
            {NAV_ITEMS.filter(item => item.key !== 'home').map(item => {
              const active = isActive(pathname, item.href);
              return (
                <Link key={item.key} href={item.href} asChild>
                  <Pressable
                    testID={`nav-${item.key}`}
                    accessibilityRole="link"
                    accessibilityState={{ selected: active }}
                    style={styles.outer}
                  >
                    {state => (
                      <View style={[styles.navLink, isHovered(state) && styles.navLinkHover, active && styles.navLinkActive]}>
                        <Text style={[styles.navLinkText, active && styles.navLinkTextActive]}>{item.label}</Text>
                      </View>
                    )}
                  </Pressable>
                </Link>
              );
            })}
            {donateUrl ? (
              <Pressable
                testID="donate-button"
                accessibilityRole="link"
                onPress={() => Linking.openURL(donateUrl)}
                style={styles.donate}
              >
                <Text style={styles.donateText}>Donate</Text>
              </Pressable>
            ) : null}
            <AccountButton />
          </View>
        ) : (
          <View style={styles.right}>
            <AccountButton />
            <Pressable
              testID="menu-button"
              accessibilityRole="button"
              accessibilityLabel="Menu"
              onPress={onOpenMenu}
              hitSlop={8}
              style={styles.iconButton}
            >
              <MenuIcon />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  inner: {
    height: 60,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  brandText: {
    fontSize: 20,
    color: colors.text,
    fontFamily: 'DMSans_700Bold',
  },
  outer: {
    borderRadius: 6,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navLink: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  navLinkHover: {
    backgroundColor: colors.subtle,
  },
  navLinkActive: {
    backgroundColor: colors.primaryTint,
  },
  navLinkText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontFamily: 'DMSans_500Medium',
  },
  navLinkTextActive: {
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
  donate: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  donateText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'DMSans_600SemiBold',
  },
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    minHeight: 40,
  },
  signIn: {
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'DMSans_700Bold',
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  menuIcon: {
    width: 22,
    gap: 4,
  },
  menuBar: {
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.text,
  },
  backIcon: {
    width: 12,
    height: 12,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.primary,
    transform: [{ rotate: '45deg' }],
    marginLeft: 4,
  },
});
