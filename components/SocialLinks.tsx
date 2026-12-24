import { company } from "../lib/config";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor">
      <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.75" />
      <circle cx="12" cy="12" r="4" strokeWidth="1.75" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M14 8.5h2.5l-.5 3H14v9h-3.5v-9H9v-3h1.5V7.2c0-2.2 1.3-3.7 3.6-3.7h2.4V6.5H14c-.55 0-.5.25-.5.9V8.5z" />
    </svg>
  );
}

export function SocialLinks({
  en,
  compact,
}: {
  en: boolean;
  compact?: boolean;
}) {
  const label = (ar: string, eng: string) => (en ? eng : ar);
  return (
    <div className={"socialLinks" + (compact ? " socialLinks--compact" : "")}>
      <a
        href={company.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label("إنستغرام وردة", "Wardeh on Instagram")}
      >
        <InstagramIcon />
        {!compact && <span>Instagram</span>}
      </a>
      <a
        href={company.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label("فيسبوك وردة", "Wardeh on Facebook")}
      >
        <FacebookIcon />
        {!compact && <span>Facebook</span>}
      </a>
    </div>
  );
}