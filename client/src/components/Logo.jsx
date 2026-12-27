import { Link } from 'react-router-dom';
import { ArchMark } from './ArchFrame';

export default function Logo({ light = false, className = '' }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="DevCasbah home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-majorelle-500 to-majorelle-800 text-white shadow-card transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
        <ArchMark className="h-6 w-6" />
      </span>
      <span
        className={`font-display text-[1.35rem] leading-none tracking-tight ${
          light ? 'text-white' : 'text-majorelle-900'
        }`}
      >
        Dev<span className={light ? 'text-sand-300' : 'text-majorelle-500'}>Casbah</span>
      </span>
    </Link>
  );
}
