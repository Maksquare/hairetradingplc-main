/**
 * Shared pure formatting utilities for phone links, contact emails, and product pack sizes.
 */

export function parsePhoneNumbers(raw: string): string[] {
  return raw
    .split(/[\/,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function formatTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

export function getConfirmedEmail(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('[') || !trimmed.includes('@')) {
    return null;
  }
  return trimmed;
}

export function parsePackGrams(sizeLabel: string): number {
  const match = sizeLabel.match(/\d+/);
  return match ? Number(match[0]) : 9999;
}

export function sortPackagingOptionsByWeight<T extends { size: string }>(options: T[]): T[] {
  return [...options].sort((a, b) => parsePackGrams(a.size) - parsePackGrams(b.size));
}

export function formatCompactPackSummary(
  options: Array<{ formatName: string; size: string }>,
  fallback = 'Wholesale Box'
): string {
  const confirmed = options.filter((o) => !o.size.toLowerCase().includes('confirm'));
  if (confirmed.length === 0) return fallback;
  if (confirmed.length > 1) {
    return sortPackagingOptionsByWeight(confirmed)
      .map((o) => o.size.replace(/\s+/g, ''))
      .join(' • ');
  }
  return confirmed[0].size;
}
