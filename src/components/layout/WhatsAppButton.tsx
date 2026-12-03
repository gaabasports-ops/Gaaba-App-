import { WhatsAppIcon } from '@/components/ui/SocialIcons';

/** Floating WhatsApp chat button. Compact by default so it never hides key actions; the label appears on hover. */
export function WhatsAppButton({ phone, message }: { phone: string; message: string }) {
  if (!phone) return null;
  const href = `https://wa.me/${phone.replace(/[^\d]/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-4 right-4 z-30 flex items-center gap-0 border border-ink-500 bg-ink p-2.5 text-bone shadow-card transition-all duration-200 hover:border-blood focus-visible:border-blood sm:bottom-6 sm:right-6 sm:p-3"
    >
      <span className="relative grid h-6 w-6 place-items-center">
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse-dot bg-blood" />
        <WhatsAppIcon className="h-6 w-6" />
      </span>
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap font-display text-sm font-bold uppercase tracking-wider transition-all duration-200 group-hover:max-w-[12rem] group-hover:pl-2.5 group-focus-visible:max-w-[12rem] group-focus-visible:pl-2.5 sm:inline">
        Chat on WhatsApp
      </span>
    </a>
  );
}
