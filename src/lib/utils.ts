import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RequestStatus, ServiceType } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format numbers into Nigerian Naira (NGN)
 */
export function formatCurrency(amount?: number | null): string {
  if (amount == null || isNaN(amount)) return '₦0';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format ISO date string into readable Date (e.g., 06 Oct 2026)
 */
export function formatDate(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return String(dateString);
    return d.toLocaleDateString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(dateString);
  }
}

/**
 * Format ISO date string into readable Date & Time (e.g., 06 Oct 2026, 09:15)
 */
export function formatDateTime(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return String(dateString);
    return d.toLocaleString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(dateString);
  }
}

/**
 * Converts snake_case or hyphenated string into Title Case label
 */
export function formatStatusLabel(str?: string | null): string {
  if (!str) return '—';
  return str
    .replace(/[_-]/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Normalizes any backend or legacy status string to a valid RequestStatus
 */
export function normalizeStatus(s?: string | null): RequestStatus {
  if (!s) return 'new';
  const clean = s.toLowerCase().replace(/-/g, '_');
  if (clean === 'service_completed' || clean === 'closed') return 'completed';
  if (clean === 'searching') return 'matching';
  const validStatuses: RequestStatus[] = [
    'new',
    'matching',
    'provider_found',
    'accepted',
    'en_route',
    'arrived',
    'diagnosing',
    'awaiting_approval',
    'in_progress',
    'completed',
    'cancelled',
    'disputed',
  ];
  return validStatuses.includes(clean as RequestStatus) ? (clean as RequestStatus) : 'new';
}

/**
 * Normalizes any service type string to a valid ServiceType
 */
export function normalizeServiceType(t?: string | null): ServiceType {
  if (!t) return 'quick_repair';
  const clean = t.toLowerCase().replace(/-/g, '_');
  if (clean === 'towing') return 'towing';
  if (clean === 'emergency') return 'emergency';
  if (clean === 'not_sure') return 'not_sure';
  return 'quick_repair';
}
