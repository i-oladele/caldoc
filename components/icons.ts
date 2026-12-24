/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * The Phosphor icons CalDoc uses (https://phosphoricons.com). Size with `size`, colour with
 * `color`, and style with `weight` ('regular', 'bold' or 'fill').
 *
 * Each icon is loaded from its own file so only these end up in the app, not the whole set of
 * 1,500. They are typed with the package's published `Icon` type rather than imported, because an
 * import would make TypeScript check the package's source files, which don't type-check against
 * this app's react-native-svg version.
 */
import type { Icon } from 'phosphor-react-native';

export const BookmarkSimpleIcon: Icon = require('phosphor-react-native/src/icons/BookmarkSimple').BookmarkSimpleIcon;
export const CaretLeftIcon: Icon = require('phosphor-react-native/src/icons/CaretLeft').CaretLeftIcon;
export const ChatCircleTextIcon: Icon = require('phosphor-react-native/src/icons/ChatCircleText').ChatCircleTextIcon;
export const CheckIcon: Icon = require('phosphor-react-native/src/icons/Check').CheckIcon;
export const ClockCounterClockwiseIcon: Icon = require('phosphor-react-native/src/icons/ClockCounterClockwise').ClockCounterClockwiseIcon;
export const CopyIcon: Icon = require('phosphor-react-native/src/icons/Copy').CopyIcon;
export const HeartIcon: Icon = require('phosphor-react-native/src/icons/Heart').HeartIcon;
export const InfoIcon: Icon = require('phosphor-react-native/src/icons/Info').InfoIcon;
export const ListIcon: Icon = require('phosphor-react-native/src/icons/List').ListIcon;
export const MagnifyingGlassIcon: Icon = require('phosphor-react-native/src/icons/MagnifyingGlass').MagnifyingGlassIcon;
export const ShareNetworkIcon: Icon = require('phosphor-react-native/src/icons/ShareNetwork').ShareNetworkIcon;
export const StarIcon: Icon = require('phosphor-react-native/src/icons/Star').StarIcon;
export const UserCircleIcon: Icon = require('phosphor-react-native/src/icons/UserCircle').UserCircleIcon;
export const XIcon: Icon = require('phosphor-react-native/src/icons/X').XIcon;
