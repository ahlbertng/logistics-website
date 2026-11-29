/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Navbar } from './components/Navbar';
import { PublicHome } from './components/PublicHome';
import { ControlTower } from './components/ControlTower';
import { QuoteModal, ShipModal } from './components/ShippingModals';
import { ShipmentServiceType } from './types/logistics';

function DhlPlatformShell() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [trackedWaybill, setTrackedWaybill] = useState<string | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);
  const [shipDefaults, setShipDefaults] = useState<{
    service: ShipmentServiceType;
    weight: number;
    destHub: string;
  }>({
    service: 'DHL Express Worldwide',
    weight: 5,
    destHub: 'LEJ-DE-02',
  });

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'home' && sectionId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTrackWaybill = (waybill: string | null) => {
    setTrackedWaybill(waybill);
    if (waybill && activeView !== 'home') {
      setActiveView('home');
      requestAnimationFrame(() => {
        const el = document.getElementById('track-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenQuote={() => setQuoteOpen(true)}
        onOpenShip={() => setShipOpen(true)}
      />

      {activeView === 'home' ? (
        <PublicHome
          trackedWaybill={trackedWaybill}
          onTrackWaybill={handleTrackWaybill}
          onOpenQuote={() => setQuoteOpen(true)}
          onOpenShip={() => setShipOpen(true)}
          onOpenControlTower={() => handleNavigate('dashboard')}
        />
      ) : (
        <ControlTower
          onBackHome={() => handleNavigate('home', 'top')}
          onOpenNewShipment={() => setShipOpen(true)}
          onInspectWaybill={(wb) => handleTrackWaybill(wb)}
        />
      )}

      <QuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        onProceedToShip={(service, weight, destHub) => {
          setShipDefaults({ service, weight, destHub });
          setShipOpen(true);
        }}
      />

      <ShipModal
        open={shipOpen}
        onClose={() => setShipOpen(false)}
        defaultService={shipDefaults.service}
        defaultWeight={shipDefaults.weight}
        defaultDestHub={shipDefaults.destHub}
        onCreated={(waybill) => {
          setTrackedWaybill(waybill);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <DhlPlatformShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
