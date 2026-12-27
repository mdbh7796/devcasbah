import { Link } from "react-router-dom";
import { Heart, MapPin } from "lucide-react";
import Logo from "./Logo";
import ZelligeDivider from "./ZelligeDivider";

const FORUM_LINKS = [
  { to: "/forum", label: "All discussions" },
  { to: "/forum?category=frontend", label: "Frontend" },
  { to: "/forum?category=backend", label: "Backend" },
  { to: "/forum?category=career-jobs", label: "Career & Jobs" },
  { to: "/forum?category=show-your-project", label: "Show your project" },
];

const COMMUNITY_LINKS = [
  { to: "/forum?sort=top", label: "Top discussions" },
  { to: "/posts/new", label: "Start a discussion" },
  { to: "/signup", label: "Create an account" },
  { to: "/login", label: "Log in" },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-majorelle-950 text-majorelle-100">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #C9A66B 0, transparent 45%), radial-gradient(circle at 85% 70%, #3B5BA5 0, transparent 50%)",
        }}
      />
      <ZelligeDivider tone="light" className="opacity-30" />
      <div className="container-page relative grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-6 text-majorelle-200/80">
            A simple, fast and welcoming forum for Moroccan developers — ask
            questions, share projects, find your next role and grow together.
          </p>
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-majorelle-100/80">
            <MapPin size={13} className="text-sand-400" />
            Made in Morocco, for Morocco and beyond
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-sand-300">
            Forum
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FORUM_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-majorelle-200/85 transition hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-sand-300">
            Community
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {COMMUNITY_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-majorelle-200/85 transition hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-majorelle-200/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} DevCasbah. All discussions belong to
            the community.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Built with{" "}
            <Heart
              size={13}
              className="fill-terracotta-400 text-terracotta-400"
            />{" "}
            and MDBH Agence
          </p>
        </div>
      </div>
    </footer>
  );
}
