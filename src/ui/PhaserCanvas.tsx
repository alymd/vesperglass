import { memo, useEffect, useRef } from 'react';
import { PhaserGameController } from '../game/PhaserGame';

/**
 * Memoized Phaser host element.
 * Cleanly creates and destroys PhaserGameController across mount/unmount/StrictMode remounts.
 */
export const PhaserCanvas = memo(function PhaserCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    const controller = new PhaserGameController(host);
    return () => {
      controller.destroy();
    };
  }, []);

  return <div ref={hostRef} className="phaser-host" aria-label="VESPERGLASS Game Canvas" />;
});
