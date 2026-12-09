import { PublicUser } from '../types';

interface HeaderProps {
  bagCount: number;
  ordersCount: number;
  currentUser: PublicUser | null;
  onOpenBag: () => void;
  onOpenOrders: () => void;
  onOpenAuth: () => void;
  onOpenAdminPage: () => void;
}

export function Header({
  bagCount,
  ordersCount,
  currentUser,
  onOpenBag,
  onOpenOrders,
  onOpenAuth,
  onOpenAdminPage,
}: HeaderProps) {
  const firstName = currentUser?.name.split(' ')[0] ?? '';

  return (
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6 md:gap-8">
        <a
          href="#top"
          className="font-serif text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-4"
        >
          Lark &amp; Crumb
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-5 md:gap-7">
          <a
            href="#menu"
            className="hidden md:inline-block text-sm font-medium text-muted hover:text-ink hover:underline underline-offset-4 decoration-ink/30 transition-colors duration-150 whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
          >
            Menu
          </a>
          <a
            href="#visit"
            className="hidden md:inline-block text-sm font-medium text-muted hover:text-ink hover:underline underline-offset-4 decoration-ink/30 transition-colors duration-150 whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
          >
            Visit
          </a>
          <button
            type="button"
            onClick={onOpenOrders}
            className="hidden sm:inline-block text-sm font-medium text-muted hover:text-ink hover:underline underline-offset-4 decoration-ink/30 transition-colors duration-150 whitespace-nowrap shrink-0 py-2 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
          >
            {ordersCount > 0 ? `Your Orders (${ordersCount})` : 'Your Orders'}
          </button>
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={onOpenAdminPage}
              className="text-sm font-medium text-pine hover:underline underline-offset-4 decoration-pine/40 transition-colors duration-150 whitespace-nowrap shrink-0 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
            >
              Admin Panel
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-sm font-medium text-muted hover:text-ink hover:underline underline-offset-4 decoration-ink/30 transition-colors duration-150 whitespace-nowrap shrink-0 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
          >
            {currentUser ? firstName : 'Sign In'}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="min-h-[40px] px-4 sm:px-5 py-2 text-sm font-medium text-white bg-pine hover:bg-pine-hover rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
          >
            {bagCount > 0 ? `Pickup Bag (${bagCount})` : 'Pickup Bag'}
          </button>
        </div>
      </div>
    </header>
  );
}
