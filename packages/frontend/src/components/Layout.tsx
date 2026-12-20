import type { ReactNode } from 'react';
import { LogOut } from 'lucide-react';
import { SnowfallCanvas } from './SnowfallCanvas';
import { StarSealMark } from './ui';
import { PineTreeRow, StringLights } from './illustrations';
import type { OrganiserSession } from '../lib/auth';

interface LayoutProps {
  children: ReactNode;
  onNavigate: (path: string) => void;
  session: OrganiserSession | null;
  onSignOut?: () => void;
  minimal?: boolean;
  overlayHeader?: boolean;
}

export function Layout({
  children,
  onNavigate,
  session,
  onSignOut,
  minimal = false,
  overlayHeader = false,
}: LayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-evergreen text-cream">
      {/* Snowfall floats gently over the twilight sky gradient without blocking clicks */}
      <div className="pointer-events-none fixed inset-0 z-[5]">
        <SnowfallCanvas />
      </div>

      <header
        className={
          overlayHeader
            ? 'absolute inset-x-0 top-0 z-20 border-b border-cream/10'
            : 'relative z-20 border-b border-cream/10'
        }
      >
        {/* Warm festive string lights draping along the very top edge */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 overflow-hidden">
          <StringLights />
        </div>
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 pb-4 pt-6 sm:px-8 sm:pb-5 sm:pt-7">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="group flex shrink-0 items-center gap-1.5 text-left sm:gap-3"
          >
            <StarSealMark className="h-6 w-6 shrink-0 transition-transform duration-300 group-hover:rotate-12 sm:h-8 sm:w-8" />
            <span className="whitespace-nowrap font-display text-[13.5px] font-medium tracking-tight text-cream sm:text-xl">
              Secret Santa, <em className="italic text-gold">Sorted</em>
            </span>
          </button>

          {!minimal && (
            <nav className="flex shrink-0 items-center gap-1 sm:gap-4" aria-label="Primary">
              {session ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('/dashboard')}
                    className="whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-cream/85 transition hover:text-gold sm:px-4 sm:py-2 sm:text-sm"
                  >
                    Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/create')}
                    className="hidden whitespace-nowrap rounded-full border border-gold/50 px-4 py-2 text-sm font-medium text-gold transition hover:bg-gold hover:text-evergreen sm:inline-flex"
                  >
                    New exchange
                  </button>
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={onSignOut}
                      aria-label="Sign out"
                      title="Sign out"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream/15 text-cream/75 transition hover:border-cream/40 hover:text-cream sm:h-9 sm:w-9"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('/dashboard')}
                    className="whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-cream/80 transition hover:text-gold sm:px-4 sm:py-2 sm:text-sm"
                  >
                    Host sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/create')}
                    className="whitespace-nowrap rounded-full bg-gold px-2.5 py-1.5 text-[11px] font-medium text-evergreen transition hover:bg-gold-soft sm:px-5 sm:py-2 sm:text-sm"
                  >
                    Start exchange
                  </button>
                </>
              )}
            </nav>
          )}
        </div>
      </header>

      <main className="relative z-10 flex-1">{children}</main>

      <footer className="relative z-10 mt-0">
        <PineTreeRow />
        <div className="bg-evergreen-ink">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-7 text-xs text-cream/65 sm:flex-row sm:items-center sm:px-8">
            <p>
              Secret Santa, Sorted · Single-cycle draws with zero peeking — not even the organiser.
            </p>
            <p className="text-cream/50">Built on AWS Lambda, DynamoDB, Cognito &amp; Amplify</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
