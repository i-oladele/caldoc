import { Platform } from 'react-native';

/**
 * React Native Web ignores accessibilityState and only lets Space press buttons, so on the web
 * radios, tabs and checkboxes need their aria- attributes and keyboard behaviour added here. The
 * native apps keep using accessibilityState.
 */

/** Props for the web only; nothing in the native apps. */
export const web = (props: Record<string, unknown>): object => (Platform.OS === 'web' ? props : {});

/** The heading's place in the page outline: 1 for the page's title, 2 for its sections. */
export const headingLevel = (level: 1 | 2 | 3) => web({ 'aria-level': level });

/** Marks the link to the page being shown. */
export const currentPage = (active: boolean) => web({ 'aria-current': active ? 'page' : undefined });

/** Ties a field to its error message, which must have the id errorId(...). */
export const errorId = (fieldId: string) => `error-${fieldId}`;
export const describedByError = (fieldId: string, hasError: boolean) =>
  web({ 'aria-invalid': hasError || undefined, 'aria-describedby': hasError ? errorId(fieldId) : undefined });

type KeyEvent = { key: string; preventDefault: () => void; currentTarget: HTMLElement };

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function press(event: KeyEvent) {
  event.preventDefault();
  event.currentTarget.click();
}

/** Arrow keys move to and choose the next option, as in the browser's own radio buttons and tabs. */
function moveWithArrows(event: KeyEvent, role: string) {
  const step = STEP[event.key];
  if (event.key === ' ') return press(event);
  if (!step) return;
  const group = event.currentTarget.closest('[role=radiogroup], [role=tablist]');
  const items = Array.from(group?.querySelectorAll<HTMLElement>(`[role=${role}]`) ?? []);
  const next = items[(items.indexOf(event.currentTarget) + step + items.length) % items.length];
  if (!next) return;
  event.preventDefault();
  next.focus();
  next.click();
}

/**
 * For one option of a radio group or tab list. `reachable` is the option Tab stops at: the chosen
 * one, or the first when none is chosen.
 */
export const optionProps = (role: 'radio' | 'tab', selected: boolean, reachable: boolean) =>
  web({
    [role === 'radio' ? 'aria-checked' : 'aria-selected']: selected,
    tabIndex: reachable ? 0 : -1,
    onKeyDown: (event: KeyEvent) => moveWithArrows(event, role),
  });

export const checkboxProps = (checked: boolean) =>
  web({
    'aria-checked': checked,
    onKeyDown: (event: KeyEvent) => {
      if (event.key === ' ') press(event);
    },
  });
