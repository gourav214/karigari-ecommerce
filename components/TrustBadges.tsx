import { Sparkles, ShieldCheck, MessageCircle } from "lucide-react";

export default function TrustBadges() {
  const badges = [
    { icon: Sparkles, label: "100% Handmade" },
    { icon: ShieldCheck, label: "Secure Ordering" },
    { icon: MessageCircle, label: "Confirmed on WhatsApp" }
  ];

  return (
    <div className="mt-6 grid grid-cols-3 gap-3 border-y border-border py-4">
      {badges.map(({ icon: Icon, label }) => (
        <div key={label} className="flex flex-col items-center gap-1.5 text-center">
          <Icon size={20} className="text-primary-dark" aria-hidden="true" />
          <span className="text-xs text-ink-secondary">{label}</span>
        </div>
      ))}
    </div>
  );
}
