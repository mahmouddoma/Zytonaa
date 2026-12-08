import { MainInfoPublicDto } from '../models/admin/admin.models';

type PublicAddress = MainInfoPublicDto['addresses'][number];

export const DEFAULT_WHATSAPP_PHONE = '201066670226';
export const DEFAULT_EMAIL = 'zaytona@zaytona.info';
export const DEFAULT_LOGO_PATH = 'assets/images/profilePic.png';

/** Formats the primary address from public company info. */
export function getPrimaryAddressText(info: MainInfoPublicDto | null | undefined): string {
  const addresses = info?.addresses ?? [];
  if (addresses.length === 0) return '';

  const primary = [...addresses].sort(
    (a, b) =>
      Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) ||
      (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  )[0];

  return formatAddressParts(primary);
}

/** Joins non-empty address segments with a separator. */
export function formatAddressParts(address?: Partial<PublicAddress> | null): string {
  if (!address) return '';
  return [address.line1, address.line2, address.city, address.state]
    .filter((part): part is string => !!part?.trim())
    .join(' - ');
}

/** Returns sorted phone numbers with primary phones first. */
export function getSortedPhoneNumbers(info: MainInfoPublicDto | null | undefined): string[] {
  return [...(info?.phones ?? [])]
    .sort(
      (a, b) =>
        Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) ||
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    )
    .map((phone) => phone.number?.trim())
    .filter((phone): phone is string => !!phone);
}

/** Returns the primary phone number or WhatsApp fallback. */
export function getPrimaryPhone(info: MainInfoPublicDto | null | undefined): string {
  return (
    getSortedPhoneNumbers(info)[0] ||
    info?.whatsAppPhone?.trim() ||
    `+${DEFAULT_WHATSAPP_PHONE}`
  );
}

/** Builds a clean WhatsApp wa.me URL from company info or a fallback number. */
export function buildWhatsappUrl(
  rawPhone?: string | null,
  message?: string
): string {
  const trimmed = (rawPhone ?? '').trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  const digits = trimmed.replace(/[^\d]/g, '') || DEFAULT_WHATSAPP_PHONE;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Sets a fallback src on broken <img> elements once without infinite loops. */
export function applyImageFallback(event: Event, fallbackPath: string): void {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  if (image.dataset['fallbackApplied'] === 'true') return;

  image.dataset['fallbackApplied'] = 'true';
  image.src = fallbackPath;
}
