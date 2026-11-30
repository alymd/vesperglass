import { DevTelemetryOverlay } from './ui/DevTelemetryOverlay';
import { PhaserCanvas } from './ui/PhaserCanvas';
import { SliceHUD } from './ui/SliceHUD';

export function App() {
  return (
    <main className="app-shell">
      <PhaserCanvas />
      <SliceHUD />
      <DevTelemetryOverlay />
    </main>
  );
}
