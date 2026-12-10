import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCalculator } from '@/calculators';
import { colors } from '@/constants/colors';
import { isHovered } from '@/components/ui';
import { useFavorites } from '@/context/FavoritesContext';
import { useRecents } from '@/context/RecentsContext';
import { CALCULATIONS, categoryName } from '@/data/calculations';
import { SPECIALTIES } from '@/utils/search';

const MAX_SHORTCUTS = 5;

function SidebarLink({
  href,
  label,
  detail,
  active,
  testID,
  onNavigate,
}: {
  href: string;
  label: string;
  detail?: string;
  active: boolean;
  testID: string;
  onNavigate?: () => void;
}) {
  return (
    <Link href={href} onPress={onNavigate} asChild>
      {/* Link passes only a plain style object through, so state styles go on an inner view. */}
      <Pressable testID={testID} accessibilityRole="link" accessibilityState={{ selected: active }} style={styles.linkOuter}>
        {state => (
          <View style={[styles.link, (state.pressed || isHovered(state)) && styles.linkHover, active && styles.linkActive]}>
            <Text style={[styles.linkText, active && styles.linkTextActive]} numberOfLines={1}>
              {label}
            </Text>
            {detail ? <Text style={styles.linkDetail}>{detail}</Text> : null}
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** Specialties, favourites and recent calculators, for browsing without searching. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { recents } = useRecents();

  const shortcut = (ids: readonly string[], prefix: string) =>
    ids
      .map(id => getCalculator(id))
      .filter(config => config !== undefined)
      .slice(0, MAX_SHORTCUTS)
      .map(config => (
        <SidebarLink
          key={config.id}
          href={`/calculator/${config.id}`}
          label={config.name}
          active={pathname === `/calculator/${config.id}`}
          testID={`${prefix}-${config.id}`}
          onNavigate={onNavigate}
        />
      ));

  return (
    <View>
      <Section title="Specialties">
        {SPECIALTIES.map(specialty => (
          <SidebarLink
            key={specialty}
            href={`/browse/${specialty}`}
            label={categoryName(specialty)}
            detail={String(CALCULATIONS.filter(calc => calc.category === specialty).length)}
            active={pathname === `/browse/${specialty}`}
            testID={`sidebar-specialty-${specialty}`}
            onNavigate={onNavigate}
          />
        ))}
      </Section>

      <Section title="Favourites">
        {favorites.length > 0 ? (
          <>
            {shortcut(favorites, 'sidebar-favorite')}
            {favorites.length > MAX_SHORTCUTS ? (
              <SidebarLink
                href="/favorites"
                label={`All ${favorites.length} favourites`}
                active={false}
                testID="sidebar-all-favorites"
                onNavigate={onNavigate}
              />
            ) : null}
          </>
        ) : (
          <Text style={styles.empty}>Tap the bookmark on a calculator to keep it here.</Text>
        )}
      </Section>

      {recents.length > 0 ? <Section title="Recent">{shortcut(recents, 'sidebar-recent')}</Section> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
    fontFamily: 'DMSans_600SemiBold',
    marginBottom: 6,
    paddingHorizontal: 12,
  },
  linkOuter: {
    borderRadius: 6,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  linkHover: {
    backgroundColor: colors.subtle,
  },
  linkActive: {
    backgroundColor: colors.primaryTint,
  },
  linkText: {
    flex: 1,
    fontSize: 15,
    color: colors.textSecondary,
    fontFamily: 'DMSans_500Medium',
  },
  linkTextActive: {
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
  linkDetail: {
    fontSize: 13,
    color: colors.placeholder,
    fontFamily: 'DMSans_400Regular',
  },
  empty: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
    paddingHorizontal: 12,
  },
});
