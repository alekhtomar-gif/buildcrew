import { useEffect, useState } from 'react';
import { Loader2, Radio } from 'lucide-react';
import { subscribeServerWake } from '../api/axios';

export default function ServerWakeBanner() {
  const [wakeState, setWakeState] = useState({ isWaking: false, message: '' });

  useEffect(() => subscribeServerWake(setWakeState), []);

  if (!wakeState.isWaking) return null;

  return (
    <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 text-xs font-medium text-amber-200 sm:text-sm">
        <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
        <Radio className="h-3.5 w-3.5 text-amber-400 hidden sm:block" />
        <span>{wakeState.message || 'Waking up cloud server... please wait a moment'}</span>
      </div>
    </div>
  );
}
