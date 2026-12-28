'use client';

import { useEffect } from 'react';
import { startDrive } from '@/drive/drive';

export function Drive() {
  useEffect(() => startDrive(), []);
  return (
    <canvas
      id="c"
      role="img"
      aria-label="A green and yellow auto-rickshaw driving from Mandya and Bengaluru, over the sea, to Dublin"
    />
  );
}
