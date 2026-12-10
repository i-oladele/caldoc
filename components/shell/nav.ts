import { useWindowDimensions } from 'react-native';

/** The main sections, shown in the menu bar on wide screens and in the menu on phones. */
export const NAV_ITEMS = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'browse', label: 'Browse', href: '/browse' },
  { key: 'favorites', label: 'Favourites', href: '/favorites' },
  { key: 'feedback', label: 'Feedback', href: '/feedback' },
  { key: 'about', label: 'About', href: '/about' },
] as const;

/** Screens at least this wide show the menu bar links and the sidebar; narrower ones use the menu. */
export const WIDE_BREAKPOINT = 960;

export function useIsWide() {
  return useWindowDimensions().width >= WIDE_BREAKPOINT;
}

/** Whether a nav link should show as the current page. */
export const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
