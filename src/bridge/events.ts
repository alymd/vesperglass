import type { AbilityId, DevTelemetrySnapshot, PlayerActionState } from '../types/game';
import type { AreaId } from '../types/world';

export interface GameEventMap {
  'engine:ready': { roomId: string };
  'player:vitals': {
    health: number;
    maxHealth: number;
    shards: number;
    abilities: readonly AbilityId[];
  };
  'player:state': { state: PlayerActionState };
  'room:entered': {
    roomId: string;
    roomName: string;
    areaId: AreaId;
    areaName: string;
  };
  'checkpoint:activated': {
    checkpointId: string;
    label: string;
  };
  'ui:prompt': {
    visible: boolean;
    text: string;
  };
  'ui:banner': {
    text: string;
    durationMs: number;
  };
  'dev:telemetry': DevTelemetrySnapshot;
  'dev:resetToStart': { reason: string };
}

export type GameEventKey = keyof GameEventMap;
export type GameEventListener<K extends GameEventKey> = (payload: GameEventMap[K]) => void;
