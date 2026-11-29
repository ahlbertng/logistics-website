import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { DhlLogo } from './DhlLogo';
import { useFirebase } from '../contexts/FirebaseContext';

export type AppView = 'home' | 'dashboard';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenQuote: () => void;
  onOpenShip: () => void;
  onOpenMyShipments: () => void;
}

export function Navbar({
  activeView,
  onNavigate,
  onOpenQuote,
  onOpenShip,
  onOpenMyShipments,
}: NavbarProps) {
  const { user, isAdmin, siteConfig, signInWithGoogle, signOutUser } = useFirebase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryColor = siteConfig.primaryColor || '#D40511';

  const handleLink = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('home', 'top');
          }}
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          aria-label={`${siteConfig.companyName} Home`}
        >
          <DhlLogo />
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-700">
          <button
            type="button"
            onClick={() => handleLink('home', 'track-section')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-neutral-950 hover:underline underline-offset-8 decoration-2 transition-colors cursor-pointer"
          >
            Track
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenShip();
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-neutral-950 hover:underline underline-offset-8 decoration-2 transition-colors cursor-pointer"
          >
            Ship
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenQuote();
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-neutral-950 hover:underline underline-offset-8 decoration-2 transition-colors cursor-pointer"
          >
            Get Quote
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'divisions-section')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-neutral-950 hover:underline underline-offset-8 decoration-2 transition-colors cursor-pointer"
          >
            Logistics
          </button>
          {user && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMyShipments();
              }}
              className="whitespace-nowrap shrink-0 py-1 hover:text-neutral-950 hover:underline underline-offset-8 decoration-2 transition-colors cursor-pointer"
            >
              My Shipments
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLink('dashboard')}
              style={activeView === 'dashboard' ? { color: primaryColor } : undefined}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeView === 'dashboard'
                  ? 'font-semibold underline underline-offset-8 decoration-2'
                  : 'hover:text-neutral-950 hover:underline underline-offset-8 decoration-2'
              }`}
            >
              Control Tower
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="hidden md:flex items-center gap-4">
              <span className="text-xs text-neutral-500 whitespace-nowrap max-w-[180px] truncate">
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={signOutUser}
                className="px-4 py-2 text-xs font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              style={{ backgroundColor: primaryColor }}
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold text-white hover:opacity-90 rounded-md transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-neutral-800 hover:bg-neutral-100 transition-colors"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-neutral-200 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLink('home', 'track-section')}
            className="w-full text-left px-3 py-3 text-sm font-medium text-neutral-800 hover:bg-neutral-50 rounded-md min-h-[44px]"
          >
            Track Shipment
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenShip();
            }}
            className="w-full text-left px-3 py-3 text-sm font-medium text-neutral-800 hover:bg-neutral-50 rounded-md min-h-[44px]"
          >
            Ship Now
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenQuote();
            }}
            className="w-full text-left px-3 py-3 text-sm font-medium text-neutral-800 hover:bg-neutral-50 rounded-md min-h-[44px]"
          >
            Get a Rate Quote
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'divisions-section')}
            className="w-full text-left px-3 py-3 text-sm font-medium text-neutral-800 hover:bg-neutral-50 rounded-md min-h-[44px]"
          >
            Logistics Divisions
          </button>
          {user && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMyShipments();
              }}
              className="w-full text-left px-3 py-3 text-sm font-medium text-neutral-800 hover:bg-neutral-50 rounded-md min-h-[44px]"
            >
              My Shipments
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLink('dashboard')}
              style={{ color: primaryColor }}
              className="w-full text-left px-3 py-3 text-sm font-semibold hover:bg-neutral-50 rounded-md min-h-[44px]"
            >
              Admin Control Tower
            </button>
          )}
          <div className="pt-3 border-t border-neutral-100">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-neutral-500 truncate">{user.email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOutUser();
                  }}
                  className="px-4 py-2.5 text-xs font-semibold bg-neutral-100 text-neutral-900 rounded-md min-h-[44px]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  signInWithGoogle();
                }}
                style={{ backgroundColor: primaryColor }}
                className="w-full py-3 text-sm font-semibold text-white rounded-md min-h-[44px]"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
