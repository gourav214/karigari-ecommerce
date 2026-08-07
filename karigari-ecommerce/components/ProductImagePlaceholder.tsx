import { ImageIcon } from "lucide-react";

export default function ProductImagePlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary-dark/50">
      <ImageIcon size={compact ? 32 : 48} strokeWidth={1.5} aria-hidden="true" />
      {!compact && <span className="text-xs font-medium">Photo coming soon</span>}
    </div>
  );
}
