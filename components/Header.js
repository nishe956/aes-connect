import Link from "next/link";
import { Search } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-outline-variant bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-col">
          <Link
            href="/"
            className="text-xl font-semibold tracking-tight text-primary"
          >
            AES Connect
          </Link>
          <p className="text-xs text-on-surface-variant">
            Comprendre l’AES, source à l’appui
          </p>
        </div>
        <Link
          href="/recherche"
          aria-label="Rechercher un événement"
          className="rounded-full p-2 text-on-surface-variant"
        >
          <Search size={24} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
