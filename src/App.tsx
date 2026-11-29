/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Navbar } from './components/Navbar';
import { PublicHome } from './components/PublicHome';
import { ControlTower } from './components/ControlTower';
import { QuoteModal, ShipModal } from './components/ShippingModals';
import { CustomerShipmentsModal } from './components/CustomerShipmentsModal';
import { ShipmentServiceType } from './types/logistics';

function DhlPlatformShell() {
  const [activeView, setActiveView] = useState<AppView>(() =>
    window.location.pathname === '/admin' ? 'dashboard' : 'home'
  );
  const [trackedWaybill, setTrackedWaybill] = useState<string | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);
  const [myShipmentsOpen, setMyShipmentsOpen] = useState(false);
  const [shipDefaults, setShipDefaults] = useState<{
    service: ShipmentServiceType;
    weight: number;
    destHub: string;
  }>({
    service: 'DHL Express Worldwide',
    weight: 5,
    destHub: 'LEJ-DE-02',
  });

  useEffect(() => {
    const onPopState = () => {
      setActiveView(window.location.pathname === '/admin' ? 'dashboard' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    const targetPath = view === 'dashboard' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }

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
      handleNavigate('home', 'track-section');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenQuote={() => setQuoteOpen(true)}
        onOpenShip={() => setShipOpen(true)}
        onOpenMyShipments={() => setMyShipmentsOpen(true)}
      />

      {activeView === 'home' ? (
        <PublicHome
          trackedWaybill={trackedWaybill}
          onTrackWaybill={handleTrackWaybill}
          onOpenQuote={() => setQuoteOpen(true)}
          onOpenShip={() => setShipOpen(true)}
          onOpenMyShipments={() => setMyShipmentsOpen(true)}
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

      <CustomerShipmentsModal
        open={myShipmentsOpen}
        onClose={() => setMyShipmentsOpen(false)}
        onTrackWaybill={(wb) => handleTrackWaybill(wb)}
        onCreateShipment={() => setShipOpen(true)}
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
