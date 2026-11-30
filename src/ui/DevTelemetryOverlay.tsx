import { useEffect, useState } from 'react';
import { gameEvents } from '../bridge/EventBus';
import { isDebugHarnessEnabled } from '../game/scenes/WorldScene';
import type { DevTelemetrySnapshot } from '../types/game';

/**
 * Development-only input and collision-box telemetry overlay (QA Step 1 & Step 2).
 * Active only in DEV builds or when `?debug=1` is present in the URL.
 * Press F3 to show/hide, R to reset Virel cleanly to the starting spawn.
 */
export function DevTelemetryOverlay() {
  const enabled = isDebugHarnessEnabled();
  const [visible, setVisible] = useState<boolean>(
    () => enabled && window.location.search.includes('debug=1'),
  );
  const [telemetry, setTelemetry] = useState<DevTelemetrySnapshot | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.code === 'F3') {
        event.preventDefault();
        setVisible((prev) => !prev);
      } else if (event.code === 'KeyR' && !event.repeat && visible) {
        gameEvents.emit('dev:resetToStart', { reason: 'hotkey' });
      }
    };

    const unsub = gameEvents.on('dev:telemetry', (snapshot) => {
      setTelemetry(snapshot);
    });

    window.addEventListener('keydown', onKeyDown);
    return () => {
      unsub();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, visible]);

  if (!enabled || !visible) {
    return null;
  }

  return (
    <aside className="dev-telemetry" aria-label="Developer Input and Physics Telemetry">
      <div className="dev-telemetry-header">
        <span>DEV TELEMETRY (F3)</span>
        <span>{telemetry?.state ?? 'BOOT'}</span>
      </div>
      {telemetry ? (
        <>
          <div>
            keys: [{telemetry.activeInputCodes.join(', ') || 'none'}]
          </div>
          <div>
            jump: held={String(telemetry.jumpHeld)} press={String(telemetry.jumpJustPressed)} rel=
            {String(telemetry.jumpJustReleased)}
          </div>
          <div>
            ground={String(telemetry.onGround)} wallDir={telemetry.wallContactDir} coyote=
            {telemetry.coyoteMs}ms buf={telemetry.jumpBufferMs}ms
          </div>
          <div>
            box: L{telemetry.bodyLeft} T{telemetry.bodyTop} R{telemetry.bodyRight} B
            {telemetry.bodyBottom}
          </div>
          <div>
            vel: vx={telemetry.velocityX} vy={telemetry.velocityY}
          </div>
          <div>
            respawn: ({telemetry.respawnX}, {telemetry.respawnY})
          </div>
        </>
      ) : (
        <div>Waiting for WorldScene telemetry...</div>
      )}
      <div className="dev-telemetry-actions">
        <button
          type="button"
          onClick={() => gameEvents.emit('dev:resetToStart', { reason: 'button' })}
        >
          Reset Start (R)
        </button>
        <button type="button" onClick={() => setVisible(false)}>
          Hide (F3)
        </button>
      </div>
    </aside>
  );
}
