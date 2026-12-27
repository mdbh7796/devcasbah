import { Star } from 'lucide-react';
import Logo from './Logo';
import ArchFrame from './ArchFrame';
import ZelligePattern from './ZelligePattern';

export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="card mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-[0.92fr_1.08fr]">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-majorelle-700 via-majorelle-800 to-majorelle-950 p-9 text-white lg:flex">
          <ZelligePattern className="text-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-sand-500/20 blur-3xl" />

          <div className="relative">
            <Logo light />
          </div>

          <div className="relative py-6">
            <ArchFrame
              className="mx-auto h-64 w-48 drop-shadow-2xl"
              frameClassName="bg-gradient-to-b from-majorelle-500 via-majorelle-700 to-majorelle-950"
            >
              <div className="relative flex h-full flex-col items-center justify-center gap-3 px-5 text-center">
                <ZelligePattern className="text-white/10" />
                <Star size={24} className="relative fill-sand-300 text-sand-300" />
                <p className="relative font-display text-2xl leading-snug text-white">
                  Ask, share, grow — together.
                </p>
                <p className="relative text-xs uppercase tracking-[0.16em] text-majorelle-200/80">
                  The DevCasbah promise
                </p>
              </div>
            </ArchFrame>
          </div>

          <p className="relative text-xs leading-6 text-majorelle-100/70">
            A calm corner of the internet for Moroccan developers — from Tangier to Dakhla and
            everywhere the diaspora builds.
          </p>
        </div>

        <div className="p-6 sm:p-10">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-majorelle-950 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && (
            <div className="mt-7 border-t border-majorelle-50 pt-5 text-sm text-slate-500">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
