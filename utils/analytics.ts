import { API_BASE_URL } from '../constants';

export type AnalyticsEventType =
  | 'search'
  | 'service_view'
  | 'contact_click'
  | 'signup_started'
  | 'signup_completed'
  | 'service_published'
  | 'request_published'
  | 'alert_created'
  | 'message_sent';

export interface AnalyticsPayload {
  query?: string;
  category?: string;
  city?: string;
  resultCount?: number;
  targetId?: string;
  userId?: string | number;
}

/**
 * Privacy-friendly product analytics tracker.
 * Respects user cookie preference: skipped if user explicitly chose "essential" only.
 */
export function trackEvent(eventType: AnalyticsEventType, payload: AnalyticsPayload = {}): void {
  try {
    const consent = localStorage.getItem('tidjob_cookie_consent');
    if (consent === 'essential') return;

    fetch(`${API_BASE_URL}/analytics/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, ...payload }),
      keepalive: true,
    }).catch(() => {
      // Never block or surface analytics errors to users
    });
  } catch {
    // Ignore storage/network errors
  }
}
