'use client';

import { stops } from '@/content';
import { END } from '@/drive/drive';

// shows on the opening screen only, and drives you to the first stop
export function SetOff() {
  const go = () => {
    const trip = document.getElementById('trip');
    if (!trip) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: (stops[0].at / END) * (trip.offsetHeight - innerHeight), behavior: still ? 'auto' : 'smooth' });
  };
  return (
    <button className="off" onClick={go}>
      Scroll to drive
      <svg viewBox="0 0 16 20" aria-hidden="true">
        <path d="M8 2v15M2 11l6 6 6-6" />
      </svg>
    </button>
  );
}
