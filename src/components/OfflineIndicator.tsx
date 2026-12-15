import { WifiOff } from 'lucide-react';

interface OfflineIndicatorProps {
  isOnline: boolean;
}

export function OfflineIndicator({ isOnline }: OfflineIndicatorProps) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-[60] flex items-center gap-2 rounded-xl bg-amber-500 text-slate-950 px-3.5 py-2 text-xs font-ml font-bold shadow-xl border border-amber-200/80"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>ഓഫ്‌ലൈൻ മോഡ് — സ്ലൈഡുകൾ കാഷിൽ നിന്ന് പ്രവർത്തിക്കുന്നു</span>
    </div>
  );
}
