'use client';

import { useSovereignStore } from '@/store/sovereign-store';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { PrepScreen } from './screens/PrepScreen';
import { MonkModeScreen } from './screens/MonkModeScreen';
import { SettlementScreen } from './screens/SettlementScreen';

export default function Home() {
  const { appState } = useSovereignStore();

  switch (appState) {
    case 'idle':
      return <WelcomeScreen />;
    case 'prep':
    case 'set':
      return <PrepScreen />;
    case 'monk_mode':
    case 'ignition':
      return <MonkModeScreen />;
    case 'settlement':
      return <SettlementScreen />;
    default:
      return <WelcomeScreen />;
  }
}
