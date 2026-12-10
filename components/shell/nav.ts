import { useWindowDimensions } from 'react-native';

/** Screens at least this wide show the sidebar all the time; narrower ones open it from a menu button. */
export const WIDE_BREAKPOINT = 960;

export function useIsWide() {
  return useWindowDimensions().width >= WIDE_BREAKPOINT;
}

/** Whether a link should show as the current page. */
export const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
