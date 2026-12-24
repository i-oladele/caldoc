import { Link, router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import Logo from '@/assets/svg/logo.svg';
import { getCalculator } from '@/calculators';
import type { CalculatorConfig } from '@/calculators/types';
import {
  BookmarkSimpleIcon,
  XIcon,
  ChatCircleTextIcon,
  ClockCounterClockwiseIcon,
  HeartIcon,
  InfoIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
} from '@/components/icons';
import { isHovered } from '@/components/ui';
import { currentPage, headingLevel } from '@/components/ui/webProps';
import { themedStyles, useColors } from '@/context/ThemeContext';
import { ACCOUNTS } from '@/constants/features';
import { DONATE_URL } from '@/constants/links';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useNewSearch } from '@/context/NewSearchContext';
import { useRecents } from '@/context/RecentsContext';
import { categoryName } from '@/data/calculations';
import { isActive } from './nav';

const MAX_FAVORITES = 8;
const MAX_RECENTS = 6;
const ICON = 20;

/* Link passes only a plain style object to its child, so hover and active styles go on an inner view. */

function CalculatorLink({ config, testID, onNavigate }: { config: CalculatorConfig; testID: string; onNavigate?: () => void }) {
  const styles = useStyles();
  const active = usePathname() === `/calculator/${config.id}`;
  return (
    <Link href={`/calculator/${config.id}`} onPress={onNavigate} asChild>
      <Pressable testID={testID} accessibilityRole="link" accessibilityState={{ selected: active }} {...currentPage(active)} style={styles.outer}>
        {state => (
          <View style={[styles.item, (state.pressed || isHovered(state)) && styles.hover, active && styles.active]}>
            <Text style={[styles.itemName, active && styles.activeText]} numberOfLines={2}>
              {config.name}
            </Text>
            <Text style={styles.itemSpecialty}>{categoryName(config.category)}</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function Section({ icon, title, count, testID, children }: { icon: ReactNode; title: string; count?: number; testID: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View testID={testID} style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.iconTile}>{icon}</View>
        <Text style={styles.sectionTitle} accessibilityRole="header" {...headingLevel(2)}>
          {title}
        </Text>
        {count ? <Text style={styles.count}>{count}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function FooterLink({
  href,
  label,
  icon,
  testID,
  onNavigate,
  accessibilityLabel,
}: {
  href: string;
  label: ReactNode;
  icon: (color: string) => ReactNode;
  testID: string;
  onNavigate?: () => void;
  accessibilityLabel?: string;
}) {
  const styles = useStyles();
  const colors = useColors();
  const active = isActive(usePathname(), href);
  return (
    <Link href={href} onPress={onNavigate} asChild>
      <Pressable
        testID={testID}
        accessibilityRole="link"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: active }}
        {...currentPage(active)}
        style={styles.outer}
      >
        {state => (
          <View style={[styles.footerLink, (state.pressed || isHovered(state)) && styles.hover, active && styles.active]}>
            {icon(active ? colors.primary : colors.textSecondary)}
            {typeof label === 'string' ? (
              <Text style={[styles.footerText, active && styles.activeText]} numberOfLines={1}>
                {label}
              </Text>
            ) : (
              label
            )}
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function AccountLink({ onNavigate }: { onNavigate?: () => void }) {
  const styles = useStyles();
  const { user } = useAuth();
  if (!user) {
    return (
      <FooterLink
        href="/account"
        label="Sign in"
        icon={color => <UserCircleIcon size={ICON} color={color} />}
        testID="nav-account"
        accessibilityLabel="Sign in"
        onNavigate={onNavigate}
      />
    );
  }
  const name = user.profile.name.trim();
  return (
    <FooterLink
      href="/account"
      testID="nav-account"
      accessibilityLabel={`Account: ${user.profile.name}`}
      onNavigate={onNavigate}
      icon={() => (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(name[0] ?? '?').toUpperCase()}</Text>
        </View>
      )}
      label={
        <View style={styles.accountText}>
          <Text style={styles.footerText} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.itemSpecialty} numberOfLines={1}>
            Your account
          </Text>
        </View>
      }
    />
  );
}

/** An icon that goes to the home screen with an empty search, ready to type, from anywhere. */
function NewSearchButton({ onNavigate }: { onNavigate?: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { requestNewSearch } = useNewSearch();
  const pathname = usePathname();

  const start = () => {
    requestNewSearch();
    onNavigate?.();
    if (pathname !== '/') {
      if (router.canDismiss()) router.dismissTo('/');
      else router.replace('/');
    }
  };

  return (
    <Pressable
      testID="nav-new-search"
      accessibilityRole="button"
      accessibilityLabel="New search"
      onPress={start}
      hitSlop={4}
      style={state => [styles.iconButton, (state.pressed || isHovered(state)) && styles.hover]}
    >
      <MagnifyingGlassIcon size={22} color={colors.text} />
    </Pressable>
  );
}

const configsFor = (ids: readonly string[], max: number) =>
  ids
    .map(id => getCalculator(id))
    .filter((config): config is CalculatorConfig => config !== undefined)
    .slice(0, max);

/**
 * The app's navigation: the logo (home), the user's favourite and recent calculators, and links to
 * Feedback, About and, when it is switched on, the account. Always shown on wide screens; opened from the menu on phones.
 */
export function Sidebar({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { favorites } = useFavorites();
  const { recents } = useRecents();
  const donateUrl = Platform.OS === 'web' ? DONATE_URL : null;

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <Link href="/" onPress={onNavigate} asChild>
          <Pressable testID="home-link" accessibilityRole="link" accessibilityLabel="CalDoc home" style={styles.brand}>
            <Logo width={32} height={32} />
            <Text style={styles.brandText}>CalDoc</Text>
          </Pressable>
        </Link>
        <NewSearchButton onNavigate={onNavigate} />
        {onClose ? (
          <Pressable
            testID="menu-close"
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            onPress={onClose}
            hitSlop={4}
            style={styles.iconButton}
          >
            <XIcon size={22} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Section
          testID="sidebar-favorites"
          icon={<BookmarkSimpleIcon size={16} color={colors.primary} weight="fill" />}
          title="Favourites"
          count={favorites.length}
        >
          {favorites.length > 0 ? (
            <>
              {configsFor(favorites, MAX_FAVORITES).map(config => (
                <CalculatorLink key={config.id} config={config} testID={`sidebar-favorite-${config.id}`} onNavigate={onNavigate} />
              ))}
              {favorites.length > MAX_FAVORITES ? (
                <Link href="/favorites" onPress={onNavigate} testID="sidebar-all-favorites" style={styles.more}>
                  See all {favorites.length}
                </Link>
              ) : null}
            </>
          ) : (
            <Text testID="sidebar-favorites-empty" style={styles.empty}>
              Tap the bookmark on a calculator to keep it here.
            </Text>
          )}
        </Section>

        <Section testID="sidebar-recent" icon={<ClockCounterClockwiseIcon size={16} color={colors.primary} weight="bold" />} title="Recent">
          {recents.length > 0 ? (
            configsFor(recents, MAX_RECENTS).map(config => (
              <CalculatorLink key={config.id} config={config} testID={`sidebar-recent-${config.id}`} onNavigate={onNavigate} />
            ))
          ) : (
            <Text testID="sidebar-recent-empty" style={styles.empty}>
              Calculators you open will appear here.
            </Text>
          )}
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        <FooterLink
          href="/feedback"
          label="Feedback"
          icon={color => <ChatCircleTextIcon size={ICON} color={color} />}
          testID="nav-feedback"
          onNavigate={onNavigate}
        />
        <FooterLink
          href="/about"
          label="About"
          icon={color => <InfoIcon size={ICON} color={color} />}
          testID="nav-about"
          onNavigate={onNavigate}
        />
        {donateUrl ? (
          <Pressable testID="donate-button" accessibilityRole="link" onPress={() => Linking.openURL(donateUrl)} style={styles.outer}>
            {state => (
              <View style={[styles.footerLink, isHovered(state) && styles.hover]}>
                <HeartIcon size={ICON} color={colors.textSecondary} />
                <Text style={styles.footerText}>Donate</Text>
              </View>
            )}
          </Pressable>
        ) : null}
        {ACCOUNTS ? <AccountLink onNavigate={onNavigate} /> : null}
      </View>
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 8,
      paddingRight: 6,
      paddingTop: 16,
      paddingBottom: 12,
    },
    brand: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    iconButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandText: {
      fontSize: 22,
      color: colors.text,
      fontFamily: 'DMSans_700Bold',
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 10,
      paddingTop: 8,
      paddingBottom: 16,
    },
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 8,
      marginBottom: 6,
    },
    iconTile: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: colors.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionTitle: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
      fontFamily: 'DMSans_600SemiBold',
    },
    count: {
      minWidth: 22,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 10,
      backgroundColor: colors.subtle,
      textAlign: 'center',
      fontSize: 12,
      color: colors.textMuted,
      fontFamily: 'DMSans_600SemiBold',
      overflow: 'hidden',
    },
    outer: {
      borderRadius: 8,
    },
    item: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      marginLeft: 36,
      borderRadius: 8,
    },
    hover: {
      backgroundColor: colors.subtle,
    },
    active: {
      backgroundColor: colors.primaryTint,
    },
    activeText: {
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
    },
    itemName: {
      fontSize: 14,
      lineHeight: 19,
      color: colors.text,
      fontFamily: 'DMSans_500Medium',
    },
    itemSpecialty: {
      marginTop: 1,
      fontSize: 12,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
    },
    more: {
      marginLeft: 46,
      paddingVertical: 12,
      fontSize: 14,
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
    },
    empty: {
      marginLeft: 46,
      marginRight: 8,
      fontSize: 13,
      lineHeight: 19,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
    },
    footer: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.divider,
      paddingHorizontal: 10,
      paddingTop: 10,
      paddingBottom: 14,
      gap: 2,
    },
    footerLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 44,
      paddingHorizontal: 12,
      borderRadius: 8,
    },
    footerText: {
      fontSize: 15,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
    },
    accountText: {
      flex: 1,
      paddingVertical: 6,
    },
    avatar: {
      width: 28,
      height: 28,
      marginLeft: -5,
      marginRight: -5,
      borderRadius: 14,
      backgroundColor: colors.primaryFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      color: colors.onFill,
      fontSize: 13,
      fontFamily: 'DMSans_700Bold',
    },
  }),
);
