import React from 'react';
import type { Icon, IconProps, IconWeight } from '@phosphor-icons/react';

import { ArrowRightIcon as PhArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowLeftIcon as PhArrowLeft } from '@phosphor-icons/react/dist/ssr/ArrowLeft';
import { ArrowUpRightIcon as PhArrowUpRight } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { CaretLeftIcon as PhCaretLeft } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { CaretRightIcon as PhCaretRight } from '@phosphor-icons/react/dist/ssr/CaretRight';
import { ArrowSquareOutIcon as PhArrowSquareOut } from '@phosphor-icons/react/dist/ssr/ArrowSquareOut';
import { CheckIcon as PhCheck } from '@phosphor-icons/react/dist/ssr/Check';
import { CheckCircleIcon as PhCheckCircle } from '@phosphor-icons/react/dist/ssr/CheckCircle';
import { SealCheckIcon as PhSealCheck } from '@phosphor-icons/react/dist/ssr/SealCheck';
import { PackageIcon as PhPackage } from '@phosphor-icons/react/dist/ssr/Package';
import { TruckIcon as PhTruck } from '@phosphor-icons/react/dist/ssr/Truck';
import { ClockIcon as PhClock } from '@phosphor-icons/react/dist/ssr/Clock';
import { ShieldCheckIcon as PhShieldCheck } from '@phosphor-icons/react/dist/ssr/ShieldCheck';
import { StackIcon as PhStack } from '@phosphor-icons/react/dist/ssr/Stack';
import { InfoIcon as PhInfo } from '@phosphor-icons/react/dist/ssr/Info';
import { ListIcon as PhList } from '@phosphor-icons/react/dist/ssr/List';
import { XIcon as PhX } from '@phosphor-icons/react/dist/ssr/X';
import { EnvelopeSimpleIcon as PhEnvelopeSimple } from '@phosphor-icons/react/dist/ssr/EnvelopeSimple';
import { PhoneCallIcon as PhPhoneCall } from '@phosphor-icons/react/dist/ssr/PhoneCall';
import { MapPinIcon as PhMapPin } from '@phosphor-icons/react/dist/ssr/MapPin';
import { HouseLineIcon as PhHouseLine } from '@phosphor-icons/react/dist/ssr/HouseLine';
import { ScalesIcon as PhScales } from '@phosphor-icons/react/dist/ssr/Scales';
import { SlideshowIcon as PhSlideshow } from '@phosphor-icons/react/dist/ssr/Slideshow';
import { MedalIcon as PhMedal } from '@phosphor-icons/react/dist/ssr/Medal';
import { PaperPlaneTiltIcon as PhPaperPlaneTilt } from '@phosphor-icons/react/dist/ssr/PaperPlaneTilt';
import { SpinnerGapIcon as PhSpinnerGap } from '@phosphor-icons/react/dist/ssr/SpinnerGap';
import { WarningCircleIcon as PhWarningCircle } from '@phosphor-icons/react/dist/ssr/WarningCircle';
import { FileTextIcon as PhFileText } from '@phosphor-icons/react/dist/ssr/FileText';
import { PlayIcon as PhPlay } from '@phosphor-icons/react/dist/ssr/Play';
import { PauseIcon as PhPause } from '@phosphor-icons/react/dist/ssr/Pause';
import { LockKeyIcon as PhLockKey } from '@phosphor-icons/react/dist/ssr/LockKey';
import { SquaresFourIcon as PhSquaresFour } from '@phosphor-icons/react/dist/ssr/SquaresFour';
import { TrayIcon as PhTray } from '@phosphor-icons/react/dist/ssr/Tray';
import { GearSixIcon as PhGearSix } from '@phosphor-icons/react/dist/ssr/GearSix';
import { HardDrivesIcon as PhHardDrives } from '@phosphor-icons/react/dist/ssr/HardDrives';
import { ClockCounterClockwiseIcon as PhClockCounterClockwise } from '@phosphor-icons/react/dist/ssr/ClockCounterClockwise';
import { ImagesSquareIcon as PhImagesSquare } from '@phosphor-icons/react/dist/ssr/ImagesSquare';
import { ImageBrokenIcon as PhImageBroken } from '@phosphor-icons/react/dist/ssr/ImageBroken';
import { SignOutIcon as PhSignOut } from '@phosphor-icons/react/dist/ssr/SignOut';
import { CloudArrowUpIcon as PhCloudArrowUp } from '@phosphor-icons/react/dist/ssr/CloudArrowUp';
import { TrashIcon as PhTrash } from '@phosphor-icons/react/dist/ssr/Trash';
import { ArrowsClockwiseIcon as PhArrowsClockwise } from '@phosphor-icons/react/dist/ssr/ArrowsClockwise';
import { ArrowCounterClockwiseIcon as PhArrowCounterClockwise } from '@phosphor-icons/react/dist/ssr/ArrowCounterClockwise';
import { FloppyDiskIcon as PhFloppyDisk } from '@phosphor-icons/react/dist/ssr/FloppyDisk';
import { PlusIcon as PhPlus } from '@phosphor-icons/react/dist/ssr/Plus';
import { PencilSimpleLineIcon as PhPencilSimpleLine } from '@phosphor-icons/react/dist/ssr/PencilSimpleLine';
import { StarIcon as PhStar } from '@phosphor-icons/react/dist/ssr/Star';
import { MagnifyingGlassIcon as PhMagnifyingGlass } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { ChatCenteredTextIcon as PhChatCenteredText } from '@phosphor-icons/react/dist/ssr/ChatCenteredText';
import { BuildingsIcon as PhBuildings } from '@phosphor-icons/react/dist/ssr/Buildings';
import { FunnelIcon as PhFunnel } from '@phosphor-icons/react/dist/ssr/Funnel';

export type BrandIconProps = IconProps;

/**
 * Wraps a Phosphor SSR icon with cohesive default weight, motion class hooks,
 * and automatic accessibility defaults for decorative vs labeled usage.
 */
function createBrandIcon(
  PhosphorComponent: Icon,
  displayName: string,
  defaultWeight: IconWeight = 'duotone',
  baseMotionClass = 'icon-motion'
) {
  function BrandIcon({
    className = '',
    weight = defaultWeight,
    'aria-hidden': ariaHidden,
    ...props
  }: IconProps) {
    const resolvedHidden = ariaHidden ?? (props['aria-label'] ? undefined : true);
    return (
      <PhosphorComponent
        weight={weight}
        aria-hidden={resolvedHidden}
        className={`${baseMotionClass} ${className}`.trim()}
        {...props}
      />
    );
  }

  BrandIcon.displayName = displayName;
  return BrandIcon;
}

// Directional & Navigation Controls
export const ArrowRightIcon = createBrandIcon(PhArrowRight, 'ArrowRightIcon', 'bold', 'icon-motion icon-nudge-r');
export const ArrowLeftIcon = createBrandIcon(PhArrowLeft, 'ArrowLeftIcon', 'bold', 'icon-motion icon-nudge-l');
export const ArrowUpRightIcon = createBrandIcon(PhArrowUpRight, 'ArrowUpRightIcon', 'bold', 'icon-motion icon-nudge-tr');
export const CaretLeftIcon = createBrandIcon(PhCaretLeft, 'CaretLeftIcon', 'bold', 'icon-motion icon-nudge-l');
export const CaretRightIcon = createBrandIcon(PhCaretRight, 'CaretRightIcon', 'bold', 'icon-motion icon-nudge-r');
export const ExternalLinkIcon = createBrandIcon(PhArrowSquareOut, 'ExternalLinkIcon', 'duotone', 'icon-motion icon-nudge-tr');
export const MenuListIcon = createBrandIcon(PhList, 'MenuListIcon', 'bold');
export const CloseIcon = createBrandIcon(PhX, 'CloseIcon', 'bold');

// Validation & Feedback
export const CheckCircleIcon = createBrandIcon(PhCheckCircle, 'CheckCircleIcon', 'duotone');
export const CheckIcon = createBrandIcon(PhCheck, 'CheckIcon', 'bold');
export const AlertCircleIcon = createBrandIcon(PhWarningCircle, 'AlertCircleIcon', 'duotone');
export const InfoIcon = createBrandIcon(PhInfo, 'InfoIcon', 'duotone');
export const SpinnerIcon = createBrandIcon(PhSpinnerGap, 'SpinnerIcon', 'bold', 'icon-spin-smooth');

// Industrial Manufacturing, Quality & Supply Chain
export const PackageIcon = createBrandIcon(PhPackage, 'PackageIcon', 'duotone', 'icon-motion icon-emblem');
export const PackageCheckIcon = createBrandIcon(PhSealCheck, 'PackageCheckIcon', 'duotone', 'icon-motion icon-emblem');
export const TruckIcon = createBrandIcon(PhTruck, 'TruckIcon', 'duotone', 'icon-motion icon-emblem');
export const ClockIcon = createBrandIcon(PhClock, 'ClockIcon', 'duotone', 'icon-motion icon-emblem');
export const ShieldCheckIcon = createBrandIcon(PhShieldCheck, 'ShieldCheckIcon', 'duotone', 'icon-motion icon-emblem');
export const LayersStackIcon = createBrandIcon(PhStack, 'LayersStackIcon', 'duotone', 'icon-motion icon-emblem');
export const ScalesIcon = createBrandIcon(PhScales, 'ScalesIcon', 'duotone', 'icon-motion icon-emblem');
export const SlideshowIcon = createBrandIcon(PhSlideshow, 'SlideshowIcon', 'duotone', 'icon-motion icon-emblem');
export const MedalIcon = createBrandIcon(PhMedal, 'MedalIcon', 'duotone', 'icon-motion icon-emblem');
export const FileTextIcon = createBrandIcon(PhFileText, 'FileTextIcon', 'duotone');

// Contact & Communication
export const MailIcon = createBrandIcon(PhEnvelopeSimple, 'MailIcon', 'duotone', 'icon-motion icon-emblem');
export const PhoneIcon = createBrandIcon(PhPhoneCall, 'PhoneIcon', 'duotone', 'icon-motion icon-emblem');
export const MapPinIcon = createBrandIcon(PhMapPin, 'MapPinIcon', 'duotone', 'icon-motion icon-emblem');
export const SendPlaneIcon = createBrandIcon(PhPaperPlaneTilt, 'SendPlaneIcon', 'duotone', 'icon-motion icon-nudge-tr');
export const HomeIcon = createBrandIcon(PhHouseLine, 'HomeIcon', 'duotone');

// Carousel & Media Controls
export const PlayIcon = createBrandIcon(PhPlay, 'PlayIcon', 'fill');
export const PauseIcon = createBrandIcon(PhPause, 'PauseIcon', 'duotone');

// Admin Workspace & CRUD Actions
export const LockKeyIcon = createBrandIcon(PhLockKey, 'LockKeyIcon', 'duotone');
export const DashboardIcon = createBrandIcon(PhSquaresFour, 'DashboardIcon', 'duotone');
export const InboxTrayIcon = createBrandIcon(PhTray, 'InboxTrayIcon', 'duotone');
export const SettingsGearIcon = createBrandIcon(PhGearSix, 'SettingsGearIcon', 'duotone');
export const HardDrivesIcon = createBrandIcon(PhHardDrives, 'HardDrivesIcon', 'duotone');
export const AuditClockIcon = createBrandIcon(PhClockCounterClockwise, 'AuditClockIcon', 'duotone');
export const ImageAddIcon = createBrandIcon(PhImagesSquare, 'ImageAddIcon', 'duotone', 'icon-motion icon-lift-up');
export const ImageBrokenIcon = createBrandIcon(PhImageBroken, 'ImageBrokenIcon', 'duotone');
export const SignOutIcon = createBrandIcon(PhSignOut, 'SignOutIcon', 'duotone');
export const UploadCloudIcon = createBrandIcon(PhCloudArrowUp, 'UploadCloudIcon', 'duotone', 'icon-motion icon-lift-up');
export const TrashIcon = createBrandIcon(PhTrash, 'TrashIcon', 'duotone');
export const RefreshIcon = createBrandIcon(PhArrowsClockwise, 'RefreshIcon', 'duotone');
export const ResetIcon = createBrandIcon(PhArrowCounterClockwise, 'ResetIcon', 'duotone');
export const SaveDiskIcon = createBrandIcon(PhFloppyDisk, 'SaveDiskIcon', 'duotone');
export const PlusIcon = createBrandIcon(PhPlus, 'PlusIcon', 'bold');
export const EditPencilIcon = createBrandIcon(PhPencilSimpleLine, 'EditPencilIcon', 'duotone');
export const StarIcon = createBrandIcon(PhStar, 'StarIcon', 'duotone');
export const SearchGlassIcon = createBrandIcon(PhMagnifyingGlass, 'SearchGlassIcon', 'duotone');
export const ChatNotesIcon = createBrandIcon(PhChatCenteredText, 'ChatNotesIcon', 'duotone');
export const BuildingsIcon = createBrandIcon(PhBuildings, 'BuildingsIcon', 'duotone');
export const FunnelIcon = createBrandIcon(PhFunnel, 'FunnelIcon', 'duotone');
