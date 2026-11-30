import { describe, expect, it, vi } from 'vitest';
import { TypedEventBus } from '../bridge/EventBus';

describe('TypedEventBus', () => {
  it('delivers typed payloads and cleans up unsubscribed listeners', () => {
    const bus = new TypedEventBus();
    const handler = vi.fn();

    const unsubscribe = bus.on('player:state', handler);
    expect(bus.listenerCount('player:state')).toBe(1);

    bus.emit('player:state', { state: 'RUN' });
    expect(handler).toHaveBeenCalledWith({ state: 'RUN' });

    unsubscribe();
    expect(bus.listenerCount('player:state')).toBe(0);

    bus.emit('player:state', { state: 'JUMP' });
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
