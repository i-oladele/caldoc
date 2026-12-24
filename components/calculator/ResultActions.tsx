import { type ReactNode, useEffect, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { CheckIcon, CopyIcon, ShareNetworkIcon } from '@/components/icons';
import { isHovered } from '@/components/ui';
import { themedStyles, useColors } from '@/context/ThemeContext';

function Action({ label, icon, onPress, testID }: { label: string; icon: ReactNode; onPress: () => void; testID: string }) {
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={state => [styles.action, (state.pressed || isHovered(state)) && styles.actionActive]}
    >
      {icon}
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const canShare = () => Platform.OS !== 'web' || (typeof navigator !== 'undefined' && 'share' in navigator);

/** Copies or shares a result as text. The apps' share sheet has its own Copy, so they show only Share. */
export function ResultActions({ name, text }: { name: string; text: string }) {
  const styles = useStyles();
  const colors = useColors();
  // The text that was copied, so "Copied" goes away as soon as the result changes.
  const [copied, setCopied] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (copied === null) return;
    const timer = setTimeout(() => setCopied(null), 3000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  const share = () => {
    // Closing the share sheet without choosing anything also counts as an error; neither needs a message.
    Share.share({ message: text, title: name }).catch(() => {});
  };

  const done = copied === text;
  return (
    <View style={styles.row}>
      {Platform.OS === 'web' ? (
        <Action
          testID="copy-result"
          label={done ? 'Copied' : 'Copy result'}
          icon={done ? <CheckIcon size={18} color={colors.primary} weight="bold" /> : <CopyIcon size={18} color={colors.primary} />}
          onPress={copy}
        />
      ) : null}
      {canShare() ? (
        <Action testID="share-result" label="Share" icon={<ShareNetworkIcon size={18} color={colors.primary} />} onPress={share} />
      ) : null}
      {failed ? (
        <Text style={styles.failed} accessibilityRole="alert">
          Could not copy. Select the text instead.
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 8,
      marginTop: 16,
    },
    action: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 44,
      paddingHorizontal: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    actionActive: {
      backgroundColor: colors.subtle,
    },
    actionText: {
      fontSize: 15,
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
    },
    failed: {
      fontSize: 14,
      color: colors.danger,
      fontFamily: 'DMSans_400Regular',
    },
  }),
);
