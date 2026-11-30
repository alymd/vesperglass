import type { GameEventKey, GameEventListener, GameEventMap } from './events';

type ListenerBucket = Map<GameEventKey, Set<GameEventListener<never>>>;

/**
 * Strictly typed publish/subscribe bridge isolating Phaser's 60fps loop
 * from React UI components. Only discrete state transitions cross this boundary.
 */
export class TypedEventBus {
  private readonly listeners: ListenerBucket = new Map();

  public on<K extends GameEventKey>(event: K, listener: GameEventListener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as GameEventListener<never>);

    return () => {
      this.off(event, listener);
    };
  }

  public off<K extends GameEventKey>(event: K, listener: GameEventListener<K>): void {
    const set = this.listeners.get(event);
    if (!set) {
      return;
    }
    set.delete(listener as GameEventListener<never>);
    if (set.size === 0) {
      this.listeners.delete(event);
    }
  }

  public emit<K extends GameEventKey>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) {
      return;
    }
    // Snapshot avoids mutation hazards if a listener unsubscribes during dispatch
    for (const listener of Array.from(set)) {
      (listener as GameEventListener<K>)(payload);
    }
  }

  public listenerCount(event?: GameEventKey): number {
    if (event) {
      return this.listeners.get(event)?.size ?? 0;
    }
    let total = 0;
    for (const set of this.listeners.values()) {
      total += set.size;
    }
    return total;
  }

  public clear(): void {
    this.listeners.clear();
  }
}

export const gameEvents = new TypedEventBus();
