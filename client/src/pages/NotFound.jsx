import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { ArchMark } from '../components/ArchFrame';
import ZelligePattern from '../components/ZelligePattern';

export default function NotFound() {
  return (
    <div className="container-page py-16 sm:py-24">
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl bg-gradient-to-br from-majorelle-700 via-majorelle-800 to-majorelle-950 px-6 py-14 text-center text-white shadow-lift sm:px-12">
        <ZelligePattern className="text-white/[0.08]" />
        <div className="relative">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-[1.5rem] border border-white/15 bg-white/10 text-white backdrop-blur">
            <ArchMark className="h-12 w-12" />
          </span>
          <p className="mt-6 font-display text-6xl text-sand-300 sm:text-7xl">404</p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl">This alley of the Casbah is empty</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-majorelle-100/80 sm:text-base">
            The page you are looking for may have been moved or never existed. Let&apos;s get you
            back to the conversation.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="btn bg-white px-5 py-3 text-majorelle-800 hover:-translate-y-0.5 hover:bg-sand-50"
            >
              <Compass size={17} />
              Back to home
            </Link>
            <Link
              to="/forum"
              className="btn border border-white/25 bg-white/5 px-5 py-3 text-white hover:-translate-y-0.5 hover:bg-white/10"
            >
              <ArrowLeft size={17} />
              Browse discussions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
