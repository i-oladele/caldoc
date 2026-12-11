import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Notice } from '@/components/ui';
import { colors } from '@/constants/colors';
import { LEGAL, legalDetailsComplete } from '@/constants/legal';

/** Building blocks for the privacy policy and terms. */
export function Heading({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.heading} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <Text style={styles.paragraph}>{children}</Text>;
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <View style={styles.list}>
      {items.map((item, index) => (
        <View key={index} style={styles.item}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.itemText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export function Strong({ children }: { children: ReactNode }) {
  return <Text style={styles.strong}>{children}</Text>;
}

/** The date, and a draft notice while the publisher's details are still to be filled in. */
export function LegalHeader({ testID }: { testID: string }) {
  return (
    <>
      <Text style={styles.updated}>Last updated: {LEGAL.lastUpdated}</Text>
      {!legalDetailsComplete() ? (
        <Notice testID={`${testID}-draft-notice`}>
          Draft: some details are still to be confirmed and this document has not yet been reviewed. It is not yet in force.
        </Notice>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  updated: {
    fontSize: 14,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
    marginBottom: 16,
  },
  heading: {
    fontSize: 19,
    lineHeight: 26,
    color: colors.text,
    fontFamily: 'DMSans_600SemiBold',
    marginTop: 24,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
    fontFamily: 'DMSans_400Regular',
    marginBottom: 10,
  },
  list: {
    marginBottom: 10,
    gap: 6,
  },
  item: {
    flexDirection: 'row',
    gap: 10,
  },
  bullet: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.primary,
    fontFamily: 'DMSans_700Bold',
  },
  itemText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
    fontFamily: 'DMSans_400Regular',
  },
  strong: {
    fontFamily: 'DMSans_600SemiBold',
    color: colors.text,
  },
});
