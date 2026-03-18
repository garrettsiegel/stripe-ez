import { useMemo, useState } from "react";

type ConsentState = "unknown" | "granted" | "denied";

const consentStorageKey = "analytics_consent";

function getStoredConsent(): ConsentState {
  if (typeof window === "undefined") {
    return "unknown";
  }

  try {
    const stored = window.localStorage.getItem(consentStorageKey);
    if (stored === "granted" || stored === "denied") {
      return stored;
    }
  } catch (_error) {
    return "unknown";
  }

  return "unknown";
}

declare global {
  interface Window {
    enableAnalytics?: () => void;
    disableAnalytics?: () => void;
  }
}

export function ConsentBanner() {
  const initialConsent = useMemo(() => getStoredConsent(), []);
  const [consent, setConsent] = useState<ConsentState>(initialConsent);

  const handleAccept = () => {
    window.enableAnalytics?.();
    setConsent("granted");
  };

  const handleDecline = () => {
    window.disableAnalytics?.();
    setConsent("denied");
  };

  if (consent !== "unknown") {
    return null;
  }

  return (
    <aside className="consent-banner" aria-label="Cookie consent">
      <div className="consent-banner__content">
        <p>
          We use Google Analytics to understand how this site is used and improve the Stripe EZ
          experience.
        </p>
      </div>
      <div className="consent-banner__actions">
        <button type="button" className="button button--ghost" onClick={handleDecline}>
          Decline
        </button>
        <button type="button" className="button button--primary" onClick={handleAccept}>
          Accept
        </button>
      </div>
    </aside>
  );
}
