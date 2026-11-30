import { useEffect, useState } from 'react';
import { GAMEPLAY_CONFIG } from '../config/gameplayConfig';
import { gameEvents } from '../bridge/EventBus';
import type { AbilityId, PlayerActionState } from '../types/game';

interface RoomHeader {
  roomName: string;
  areaName: string;
}

export function SliceHUD() {
  const [health, setHealth] = useState<number>(GAMEPLAY_CONFIG.player.maxHealth);
  const [maxHealth, setMaxHealth] = useState<number>(GAMEPLAY_CONFIG.player.maxHealth);
  const [shards, setShards] = useState<number>(0);
  const [abilities, setAbilities] = useState<readonly AbilityId[]>(['melee_blade', 'wall_cling']);
  const [playerState, setPlayerState] = useState<PlayerActionState>('IDLE');
  const [roomHeader, setRoomHeader] = useState<RoomHeader>({
    roomName: 'Slag Pit Vestibule',
    areaName: 'Ash-Kiln Undercroft',
  });
  const [prompt, setPrompt] = useState<string>('');
  const [banner, setBanner] = useState<string>('');

  useEffect(() => {
    let bannerTimer: number | undefined;

    const unsubVitals = gameEvents.on('player:vitals', (payload) => {
      setHealth(payload.health);
      setMaxHealth(payload.maxHealth);
      setShards(payload.shards);
      setAbilities(payload.abilities);
    });

    const unsubState = gameEvents.on('player:state', (payload) => {
      setPlayerState(payload.state);
    });

    const unsubRoom = gameEvents.on('room:entered', (payload) => {
      setRoomHeader({ roomName: payload.roomName, areaName: payload.areaName });
    });

    const unsubPrompt = gameEvents.on('ui:prompt', (payload) => {
      setPrompt(payload.visible ? payload.text : '');
    });

    const unsubBanner = gameEvents.on('ui:banner', (payload) => {
      setBanner(payload.text);
      if (bannerTimer !== undefined) {
        window.clearTimeout(bannerTimer);
      }
      bannerTimer = window.setTimeout(() => {
        setBanner('');
      }, payload.durationMs);
    });

    return () => {
      unsubVitals();
      unsubState();
      unsubRoom();
      unsubPrompt();
      unsubBanner();
      if (bannerTimer !== undefined) {
        window.clearTimeout(bannerTimer);
      }
    };
  }, []);

  const hasDash = abilities.includes('phase_dash');
  const hasDoubleJump = abilities.includes('harmonic_lift');

  return (
    <div className="hud-layer">
      <div className="hud-top">
        <div className="hud-vitals">
          <div className="hud-title-row">
            <span className="hud-char-name">Virel</span>
            <span className="hud-shards">Shards: {shards}</span>
          </div>
          <div className="vessel-row" aria-label={`Health ${health} of ${maxHealth}`}>
            {Array.from({ length: maxHealth }, (_, index) => (
              <div
                key={index}
                className={index < health ? 'vessel filled' : 'vessel'}
              />
            ))}
          </div>
        </div>

        <div className="hud-room-card">
          <div className="hud-area-label">{roomHeader.areaName}</div>
          <div className="hud-room-name">{roomHeader.roomName}</div>
        </div>
      </div>

      <div>
        {banner && <div className="hud-banner">{banner}</div>}
        {prompt && !banner && <div className="hud-banner">{prompt}</div>}

        <div className="hud-bottom">
          <div className="hud-controls">
            <span>
              <kbd>A/D</kbd>
              <kbd>←/→</kbd> Move
            </span>
            <span>
              <kbd>Space</kbd>
              <kbd>Z</kbd> {hasDoubleJump ? 'Jump / Double / Wall' : 'Jump / Wall-Jump'}
            </span>
            <span>
              <kbd>J</kbd>
              <kbd>X</kbd> Tuning Blade (+ ↑/↓)
            </span>
            {hasDash && (
              <span>
                <kbd>K</kbd>
                <kbd>Shift</kbd> Phase Dash
              </span>
            )}
            <span>
              <kbd>E</kbd> Interact
            </span>
          </div>
          <div className="hud-status-badge">STATE: {playerState}</div>
        </div>
      </div>
    </div>
  );
}
