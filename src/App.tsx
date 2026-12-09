import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, ArrowUpRight, Plus, X, RotateCcw } from 'lucide-react';
import { Header } from './components/Header';
import { MenuImage } from './components/MenuImage';
import { ItemDetailModal } from './components/ItemDetailModal';
import { DrawerTab, PickupDrawer } from './components/PickupDrawer';
import { AuthModal } from './components/AuthModal';
import { AdminPage } from './components/AdminPage';
import { BAKE_SCHEDULE, CRAFT_PILLARS, HERO_IMAGE, MENU_ITEMS } from './data/menu';
import {
  CartItem,
  MenuCategory,
  MenuItem,
  OrderReceipt,
  OrderStatus,
  PublicUser,
  ReservationInquiry,
  UserAccount,
  UserRole,
} from './types';
import {
  loadCurrentSession,
  loadStoredUsers,
  saveCurrentSession,
  saveStoredUsers,
  toPublicUser,
} from './utils/auth';

const ORDERS_STORAGE_KEY = 'lark_crumb_orders';
const MENU_STORAGE_KEY = 'lark_crumb_menu';
const RESERVATIONS_STORAGE_KEY = 'lark_crumb_reservations';

const CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'viennoiserie', label: 'Viennoiserie' },
  { id: 'sourdough', label: 'Sourdough' },
  { id: 'coffee', label: 'Coffee & Matcha' },
];

export default function App() {
  const [view, setView] = useState<'storefront' | 'admin'>('storefront');
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(() => loadCurrentSession());
  const [accounts, setAccounts] = useState<UserAccount[]>(() => loadStoredUsers());
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(MENU_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as MenuItem[]) : MENU_ITEMS;
    } catch {
      return MENU_ITEMS;
    }
  });

  const [orders, setOrders] = useState<OrderReceipt[]>(() => {
    try {
      const saved = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderReceipt[]) : [];
    } catch {
      return [];
    }
  });

  const [reservations, setReservations] = useState<ReservationInquiry[]>(() => {
    try {
      const saved = window.localStorage.getItem(RESERVATIONS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReservationInquiry[]) : [];
    } catch {
      return [];
    }
  });

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('bag');
  const [highlightedOrderNumber, setHighlightedOrderNumber] = useState<string | null>(null);
  const [activeBillAlert, setActiveBillAlert] = useState<OrderReceipt | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [menuItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  useEffect(() => {
    if (!activeBillAlert) return;
    const timer = window.setTimeout(() => {
      setActiveBillAlert(null);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [activeBillAlert]);

  // Visit / Whole-Loaf Inquiry form state
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryDate, setInquiryDate] = useState('');
  const [inquiryNotes, setInquiryNotes] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState<{
    name: string;
    date: string;
  } | null>(null);

  const bagCount = useMemo(
    () => cart.reduce((total, entry) => total + entry.quantity, 0),
    [cart]
  );

  const handleAddToBag = (
    item: MenuItem,
    selectedOption?: string,
    priceDelta = 0,
    quantity = 1
  ) => {
    const resolvedOption = selectedOption ?? item.options?.choices[0]?.name;
    const resolvedDelta =
      selectedOption !== undefined
        ? priceDelta
        : (item.options?.choices[0]?.priceDelta ?? 0);
    const unitPrice = item.price + resolvedDelta;
    const key = `${item.id}::${resolvedOption ?? 'standard'}`;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: Math.min(20, entry.quantity + quantity) }
            : entry
        );
      }
      return [
        ...prev,
        {
          key,
          item,
          selectedOption: resolvedOption,
          unitPrice,
          quantity,
        },
      ];
    });

    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === item.id ? null : current));
    }, 1200);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handlePlaceOrder = (receipt: OrderReceipt) => {
    setOrders((prev) => [receipt, ...prev]);
    setCart([]);
    setHighlightedOrderNumber(receipt.orderNumber);
    setActiveBillAlert(receipt);
  };

  const handleOrderAgain = (order: OrderReceipt) => {
    setCart((prev) => {
      const next = [...prev];
      for (const orderEntry of order.items) {
        const existingIndex = next.findIndex((c) => c.key === orderEntry.key);
        if (existingIndex >= 0) {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: Math.min(20, next[existingIndex].quantity + orderEntry.quantity),
          };
        } else {
          next.push({ ...orderEntry });
        }
      }
      return next;
    });
    setActiveBillAlert(null);
    setDrawerTab('bag');
    setIsBagOpen(true);
  };

  const handleOpenBag = () => {
    setDrawerTab('bag');
    setIsBagOpen(true);
  };

  const handleOpenOrders = (orderNum?: string) => {
    if (orderNum) {
      setHighlightedOrderNumber(orderNum);
    }
    setDrawerTab('orders');
    setIsBagOpen(true);
  };

  const handleAuthSuccess = (user: PublicUser, updatedAccounts?: UserAccount[]) => {
    setCurrentUser(user);
    if (updatedAccounts) {
      setAccounts(updatedAccounts);
    } else {
      setAccounts(loadStoredUsers());
    }
    if (user.role === 'admin') {
      setView('admin');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleSignOut = () => {
    saveCurrentSession(null);
    setCurrentUser(null);
    setView('storefront');
  };

  // Admin handlers
  const handleUpdateOrderStatus = (orderNumber: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
    );
  };

  const handleDeleteOrder = (orderNumber: string) => {
    setOrders((prev) => prev.filter((o) => o.orderNumber !== orderNumber));
  };

  const handleAddMenuItem = (item: MenuItem) => {
    setMenuItems((prev) => [item, ...prev]);
  };

  const handleUpdateMenuItem = (id: string, updates: Partial<MenuItem>) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDeleteMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateReservationStatus = (
    id: string,
    status: ReservationInquiry['status']
  ) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleDeleteReservation = (id: string) => {
    setReservations((prev) => prev.filter((r) => r.id !== id));
  };

  const handleUpdateAccountRole = (id: string, role: UserRole) => {
    const updated = accounts.map((acc) => (acc.id === id ? { ...acc, role } : acc));
    setAccounts(updated);
    saveStoredUsers(updated);
    if (currentUser?.id === id) {
      const target = updated.find((a) => a.id === id);
      if (target) {
        const publicUser = toPublicUser(target);
        setCurrentUser(publicUser);
        saveCurrentSession(publicUser);
      }
    }
  };

  const handleDeleteAccount = (id: string) => {
    if (currentUser?.id === id) return;
    const updated = accounts.filter((acc) => acc.id !== id);
    setAccounts(updated);
    saveStoredUsers(updated);
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim() || !inquiryNotes.trim()) {
      setInquiryError('Please fill in your name, email, and request details.');
      return;
    }
    setInquiryError('');
    const requestedDate = inquiryDate || 'Next available morning';
    const newInquiry: ReservationInquiry = {
      id: `res_${Date.now().toString(36)}`,
      name: inquiryName.trim(),
      email: inquiryEmail.trim(),
      date: requestedDate,
      notes: inquiryNotes.trim(),
      status: 'New',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    };
    setReservations((prev) => [newInquiry, ...prev]);

    setInquirySubmitted({
      name: inquiryName.trim(),
      date: requestedDate,
    });
    setInquiryName('');
    setInquiryEmail('');
    setInquiryDate('');
    setInquiryNotes('');
  };

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return menuItems;
    return menuItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, menuItems]);

  const featuredBakery = useMemo(
    () =>
      filteredItems.filter(
        (item) => item.featured && (item.category === 'viennoiserie' || item.category === 'sourdough')
      ),
    [filteredItems]
  );

  const featuredDrinks = useMemo(
    () => filteredItems.filter((item) => item.featured && item.category === 'coffee'),
    [filteredItems]
  );

  const ledgerBakery = useMemo(
    () =>
      filteredItems.filter(
        (item) => !item.featured && (item.category === 'viennoiserie' || item.category === 'sourdough')
      ),
    [filteredItems]
  );

  const ledgerDrinks = useMemo(
    () => filteredItems.filter((item) => !item.featured && item.category === 'coffee'),
    [filteredItems]
  );

  const renderPhotoCard = (item: MenuItem) => {
    const isAdded = recentlyAddedId === item.id;
    const isSoldOut = item.available === false;
    return (
      <article key={item.id} className="group flex flex-col">
        <button
          type="button"
          onClick={() => setSelectedItem(item)}
          className="block w-full aspect-[4/3] bg-surface overflow-hidden rounded-sm text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
        >
          <MenuImage
            src={item.image}
            alt={item.name}
            title={item.name}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
              isSoldOut ? 'opacity-65 grayscale-[25%]' : ''
            }`}
          />
        </button>

        <div className="pt-4 flex-1 flex flex-col">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-xs text-muted tracking-wide">
              {item.categoryLabel}
              {item.tag ? ` · ${item.tag}` : ''}
              {isSoldOut ? ' · Sold Out' : ''}
            </p>
            <span className="text-sm font-medium text-ink tabular-nums shrink-0">
              ${item.price.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedItem(item)}
            className="text-left mt-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine"
          >
            <h3 className="font-serif text-2xl font-medium text-ink group-hover:text-pine transition-colors duration-150">
              {item.name}
            </h3>
          </button>

          <p className="text-sm text-muted leading-relaxed mt-1.5 flex-1">
            {item.description}
          </p>

          <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setSelectedItem(item)}
              className="text-xs font-medium text-muted hover:text-ink underline underline-offset-4 decoration-hairline hover:decoration-ink/40 transition-colors duration-150 py-2 cursor-pointer whitespace-nowrap"
            >
              Ingredients &amp; Options
            </button>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => handleAddToBag(item)}
              className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-sm transition-colors duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-pine ${
                isSoldOut
                  ? 'border border-hairline text-muted/60 cursor-not-allowed'
                  : isAdded
                  ? 'bg-pine text-white cursor-pointer'
                  : 'border border-hairline text-ink hover:border-pine hover:bg-pine hover:text-white cursor-pointer'
              }`}
            >
              {isSoldOut ? (
                <span>Sold Out</span>
              ) : isAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    );
  };

  const renderLedgerRow = (item: MenuItem) => {
    const isAdded = recentlyAddedId === item.id;
    const isSoldOut = item.available === false;
    return (
      <div
        key={item.id}
        className="py-4 border-b border-hairline flex items-start justify-between gap-6"
      >
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedItem(item)}
              className="font-serif text-xl font-medium text-ink hover:text-pine transition-colors duration-150 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-pine"
            >
              {item.name}
            </button>
            <span className="text-xs text-muted">
              {item.categoryLabel}
              {isSoldOut ? ' · Sold Out' : ''}
            </span>
          </div>
          <p className="text-sm text-muted leading-relaxed mt-1">{item.description}</p>
        </div>

        <div className="flex items-center gap-4 shrink-0 pt-0.5">
          <span className="text-sm font-medium text-ink tabular-nums">
            ${item.price.toFixed(2)}
          </span>
          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => handleAddToBag(item)}
            aria-label={`Add ${item.name} to pickup bag`}
            className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 inline-flex items-center gap-1 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-pine ${
              isSoldOut
                ? 'border border-hairline text-muted/60 cursor-not-allowed'
                : isAdded
                ? 'bg-pine text-white cursor-pointer'
                : 'border border-hairline text-ink hover:border-pine hover:bg-pine hover:text-white cursor-pointer'
            }`}
          >
            {isSoldOut ? (
              <span>Sold Out</span>
            ) : isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  if (view === 'admin' && currentUser?.role === 'admin') {
    return (
      <AdminPage
        currentUser={currentUser}
        orders={orders}
        menuItems={menuItems}
        reservations={reservations}
        accounts={accounts}
        onBackToStorefront={() => setView('storefront')}
        onSignOut={handleSignOut}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onAddMenuItem={handleAddMenuItem}
        onUpdateMenuItem={handleUpdateMenuItem}
        onDeleteMenuItem={handleDeleteMenuItem}
        onUpdateReservationStatus={handleUpdateReservationStatus}
        onDeleteReservation={handleDeleteReservation}
        onUpdateAccountRole={handleUpdateAccountRole}
        onDeleteAccount={handleDeleteAccount}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        bagCount={bagCount}
        ordersCount={orders.length}
        currentUser={currentUser}
        onOpenBag={handleOpenBag}
        onOpenOrders={() => handleOpenOrders()}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAdminPage={() => {
          setView('admin');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-6xl mx-auto px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:py-8">
              <p className="text-xs sm:text-sm text-muted tracking-wide">
                214 Mercer Street · Open Daily 7:00 AM
              </p>

              <h1 className="font-serif text-[clamp(2.5rem,4.5vw,4rem)] leading-[1.06] tracking-tight font-medium text-ink mt-4 text-balance">
                Slow-fermented loaves and morning espresso.
              </h1>

              <p className="text-base md:text-lg text-muted leading-relaxed mt-5 max-w-lg">
                Every morning at five-thirty, we pull blistered country sourdough from our hearth,
                fold Normandy butter into flaky pastry, and dial in single-origin coffee.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href="#menu"
                  className="min-h-[44px] px-6 py-3 bg-pine hover:bg-pine-hover text-white text-sm font-medium rounded-sm transition-colors duration-150 inline-flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
                >
                  Explore Today&apos;s Menu
                </a>
                <a
                  href="#visit"
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-pine underline underline-offset-4 decoration-hairline hover:decoration-pine transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Hours &amp; Directions</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] lg:aspect-auto lg:h-full min-h-[320px] lg:min-h-[480px] bg-surface rounded-sm overflow-hidden">
                <MenuImage
                  src={HERO_IMAGE}
                  alt="Lark & Crumb espresso bar and pastry counter in morning sunlight"
                  title="Lark & Crumb Counter"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Craft Bar */}
          <div className="mt-12 lg:mt-16 border-y border-hairline grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-hairline">
            <div className="py-4 sm:px-5 first:pl-0">
              <p className="text-xs text-muted tabular-nums">01 · Stone-Milled Flour</p>
              <p className="text-sm font-medium text-ink mt-1">Regional Red Fife &amp; rye</p>
            </div>
            <div className="py-4 sm:px-5">
              <p className="text-xs text-muted tabular-nums">02 · Wild Levain</p>
              <p className="text-sm font-medium text-ink mt-1">24-hour cold fermentation</p>
            </div>
            <div className="py-4 sm:px-5">
              <p className="text-xs text-muted tabular-nums">03 · French Lamination</p>
              <p className="text-sm font-medium text-ink mt-1">Normandy cultured butter</p>
            </div>
            <div className="py-4 sm:px-5 last:pr-0">
              <p className="text-xs text-muted tabular-nums">04 · Direct-Trade Roast</p>
              <p className="text-sm font-medium text-ink mt-1">Small-batch seasonal lots</p>
            </div>
          </div>
        </section>

        {/* Daily Menu & Pickup Ordering */}
        <section id="menu" className="max-w-6xl mx-auto px-6 py-12 lg:py-16 scroll-mt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
            <div>
              <p className="text-xs text-muted tracking-wide">Counter &amp; Espresso Bar</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ink mt-1.5 text-balance">
                Today&apos;s Menu
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter menu by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface rounded-sm self-start md:self-auto"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category.id)}
                    className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine ${
                      isActive
                        ? 'bg-canvas text-ink shadow-xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photographed Signature Bakes */}
          {featuredBakery.length > 0 && (
            <div className="mt-10">
              <div
                className={`grid grid-cols-1 gap-8 ${
                  featuredBakery.length === 1
                    ? 'md:grid-cols-2 lg:grid-cols-3'
                    : featuredBakery.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {featuredBakery.map(renderPhotoCard)}
              </div>
            </div>
          )}

          {/* Photographed Espresso & Tea Highlights */}
          {featuredDrinks.length > 0 && (
            <div className={featuredBakery.length > 0 ? 'mt-12 pt-12 border-t border-hairline' : 'mt-10'}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {featuredDrinks.map(renderPhotoCard)}
              </div>
            </div>
          )}

          {/* Full Daily Ledger */}
          {(ledgerBakery.length > 0 || ledgerDrinks.length > 0) && (
            <div className="mt-14 pt-12 border-t border-hairline">
              <div className="mb-8">
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
                  Full Daily Counter Ledger
                </h3>
                <p className="text-sm text-muted mt-1">
                  Baked and brewed in limited morning batches. Tap any item to customize or view ingredients.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-10">
                {ledgerBakery.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-muted pb-2 border-b border-ink/20">
                      Boulangerie &amp; Viennoiserie
                    </h4>
                    <div>{ledgerBakery.map(renderLedgerRow)}</div>
                  </div>
                )}

                {ledgerDrinks.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-muted pb-2 border-b border-ink/20">
                      Coffee &amp; Seasonal Espresso
                    </h4>
                    <div>{ledgerDrinks.map(renderLedgerRow)}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Our Craft & Daily Bake Schedule */}
        <section id="craft" className="bg-surface border-y border-hairline py-16 lg:py-20 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="text-xs text-muted tracking-wide">Our Craft</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ink mt-2 text-balance">
                Unrushed fermentation, regional grain, and quiet hospitality.
              </h2>
              <p className="text-base text-muted leading-relaxed mt-4 max-w-2xl">
                Founded by bakers Clara Lindqvist and Mateo Alvarez, Lark &amp; Crumb began with a
                single deck oven and a stone grain mill. Everything we serve is mixed by hand,
                fermented overnight, and paired with bright, cleanly roasted coffee.
              </p>

              <div className="mt-10 divide-y divide-hairline border-y border-hairline">
                {CRAFT_PILLARS.map((pillar) => (
                  <div key={pillar.number} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <span className="sm:col-span-2 text-xs font-medium text-muted tabular-nums pt-1">
                      {pillar.number}.
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-serif text-2xl font-medium text-ink">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-muted leading-relaxed mt-1.5">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div id="schedule" className="lg:col-span-5 scroll-mt-24">
              <div className="bg-canvas border border-hairline rounded-sm p-6 sm:p-8">
                <p className="text-xs text-muted tracking-wide">Oven Timetable</p>
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink mt-1.5">
                  Daily Bake Schedule
                </h3>
                <p className="text-sm text-muted leading-relaxed mt-2">
                  Loaves and pastries move directly from the cooling racks to the front counter throughout the morning.
                </p>

                <ul className="mt-6 divide-y divide-hairline border-t border-hairline">
                  {BAKE_SCHEDULE.map((slot) => (
                    <li
                      key={slot.time}
                      className="py-4 flex items-baseline justify-between gap-6"
                    >
                      <span className="text-xs font-medium text-pine tabular-nums whitespace-nowrap shrink-0">
                        {slot.time}
                      </span>
                      <span className="text-sm text-ink text-right">{slot.batch}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-5 border-t border-hairline flex items-center justify-between gap-4">
                  <p className="text-xs text-muted">
                    Ordering for a dinner or studio meeting?
                  </p>
                  <a
                    href="#visit"
                    className="text-xs font-medium text-ink hover:text-pine underline underline-offset-4 whitespace-nowrap shrink-0 py-1"
                  >
                    Reserve Whole Loaves
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visit & Whole-Loaf / Gathering Inquiry */}
        <section id="visit" className="max-w-6xl mx-auto px-6 py-16 lg:py-20 scroll-mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="text-xs text-muted tracking-wide">Visit the Bakehouse</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ink mt-2">
                  Hours &amp; Location
                </h2>
                <p className="text-sm text-muted leading-relaxed mt-3">
                  Sunny window counter seating inside, plus a quiet courtyard bench out back. Walk-ins welcome all day.
                </p>
              </div>

              <div className="space-y-5 pt-4 border-t border-hairline text-sm">
                <div className="flex justify-between gap-6">
                  <span className="text-muted">Address</span>
                  <span className="text-ink text-right font-medium">
                    214 Mercer Street<br />
                    Portland, OR 97209
                  </span>
                </div>
                <div className="flex justify-between gap-6 pt-4 border-t border-hairline">
                  <span className="text-muted">Monday – Friday</span>
                  <span className="text-ink tabular-nums">7:00 AM – 4:00 PM</span>
                </div>
                <div className="flex justify-between gap-6 pt-4 border-t border-hairline">
                  <span className="text-muted">Saturday – Sunday</span>
                  <span className="text-ink tabular-nums">7:30 AM – 5:00 PM</span>
                </div>
                <div className="flex justify-between gap-6 pt-4 border-t border-hairline">
                  <span className="text-muted">Counter Phone</span>
                  <span className="text-ink tabular-nums">(503) 555-0194</span>
                </div>
                <div className="flex justify-between gap-6 pt-4 border-t border-hairline">
                  <span className="text-muted">Email</span>
                  <span className="text-ink">hello@larkandcrumb.com</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-surface/70 border border-hairline rounded-sm p-6 sm:p-8">
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
                  Reserve Whole Loaves &amp; Pastry Boxes
                </h3>
                <p className="text-sm text-muted mt-1.5 leading-relaxed">
                  Planning a morning gathering or looking to set aside four or more sourdough loaves? Leave a note and our bakers will confirm availability.
                </p>

                {inquirySubmitted ? (
                  <div className="mt-6 p-6 bg-canvas border border-hairline rounded-sm">
                    <div className="flex items-center gap-2 text-pine text-sm font-medium">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Reservation Request Received</span>
                    </div>
                    <p className="text-sm text-muted mt-2 leading-relaxed">
                      Thank you, <span className="text-ink font-medium">{inquirySubmitted.name}</span>. Our
                      morning baker team has logged your request for{' '}
                      <span className="text-ink font-medium">{inquirySubmitted.date}</span> and will reply
                      by 5:00 PM today.
                    </p>
                    <button
                      type="button"
                      onClick={() => setInquirySubmitted(null)}
                      className="mt-5 min-h-[40px] px-4 py-2 border border-hairline text-xs font-medium text-ink hover:bg-surface rounded-sm transition-colors duration-150 cursor-pointer"
                    >
                      Send Another Request
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInquirySubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="inquiry-name" className="block text-xs font-medium text-ink mb-1.5">
                          Your Name
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          placeholder="Hannah Mercer"
                          className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                        />
                      </div>
                      <div>
                        <label htmlFor="inquiry-email" className="block text-xs font-medium text-ink mb-1.5">
                          Email Address
                        </label>
                        <input
                          id="inquiry-email"
                          type="email"
                          value={inquiryEmail}
                          onChange={(e) => setInquiryEmail(e.target.value)}
                          placeholder="hannah@example.com"
                          className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inquiry-date" className="block text-xs font-medium text-ink mb-1.5">
                        Preferred Pickup Date
                      </label>
                      <input
                        id="inquiry-date"
                        type="date"
                        value={inquiryDate}
                        onChange={(e) => setInquiryDate(e.target.value)}
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                      />
                    </div>

                    <div>
                      <label htmlFor="inquiry-notes" className="block text-xs font-medium text-ink mb-1.5">
                        Loaves or Pastry Box Details
                      </label>
                      <textarea
                        id="inquiry-notes"
                        rows={3}
                        value={inquiryNotes}
                        onChange={(e) => setInquiryNotes(e.target.value)}
                        placeholder="e.g., 2 Heritage Country Boules, 1 box of 12 assorted croissants and cardamom knots..."
                        className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                      />
                    </div>

                    {inquiryError && (
                      <p role="alert" className="text-xs text-red-700 font-medium">
                        {inquiryError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="min-h-[44px] px-6 py-2.5 bg-pine hover:bg-pine-hover text-white text-sm font-medium rounded-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
                    >
                      Send Reservation Request
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-hairline bg-canvas">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-xl font-semibold text-ink">Lark &amp; Crumb</p>
            <p className="text-xs text-muted mt-1">
              214 Mercer Street, Portland · Open Daily from 7:00 AM
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-muted">
            <a href="#menu" className="hover:text-ink transition-colors duration-150">
              Menu
            </a>
            <a href="#schedule" className="hover:text-ink transition-colors duration-150">
              Bake Schedule
            </a>
            <a href="#craft" className="hover:text-ink transition-colors duration-150">
              Our Craft
            </a>
            <a href="#visit" className="hover:text-ink transition-colors duration-150">
              Visit
            </a>
            <button
              type="button"
              onClick={() => handleOpenOrders()}
              className="hover:text-ink transition-colors duration-150 cursor-pointer tabular-nums"
            >
              {orders.length > 0 ? `Your Orders (${orders.length})` : 'Your Orders'}
            </button>
            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setView('admin');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="text-pine font-medium hover:underline underline-offset-4 cursor-pointer"
              >
                Admin Panel
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="hover:text-ink transition-colors duration-150 cursor-pointer"
            >
              {currentUser ? `Account (${currentUser.name.split(' ')[0]})` : 'Sign In / Register'}
            </button>
            <span aria-hidden="true">·</span>
            <span>&copy; 2026 Lark &amp; Crumb</span>
          </div>
        </div>
      </footer>

      {/* Pickup Bill Alert Notification */}
      {activeBillAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 w-[calc(100%-2.5rem)] max-w-sm bg-canvas border border-hairline shadow-xl rounded-sm p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-pine tabular-nums">
                Pickup Bill #{activeBillAlert.orderNumber} · ${activeBillAlert.total.toFixed(2)}
              </p>
              <p className="font-serif text-lg font-medium text-ink mt-0.5">
                {activeBillAlert.pickupWindow}
              </p>
              <p className="text-xs text-muted mt-0.5">
                Text ready alert to {activeBillAlert.phone} · Pay at counter
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveBillAlert(null)}
              aria-label="Dismiss pickup bill alert"
              className="w-8 h-8 flex items-center justify-center text-muted hover:text-ink transition-colors duration-150 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-hairline flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const target = activeBillAlert.orderNumber;
                setActiveBillAlert(null);
                handleOpenOrders(target);
              }}
              className="flex-1 min-h-[36px] px-3 py-1.5 border border-hairline bg-surface/60 hover:bg-surface text-xs font-medium text-ink rounded-sm transition-colors duration-150 cursor-pointer"
            >
              View Bill
            </button>
            <button
              type="button"
              onClick={() => handleOrderAgain(activeBillAlert)}
              className="flex-1 min-h-[36px] px-3 py-1.5 bg-pine hover:bg-pine-hover text-white text-xs font-medium rounded-sm transition-colors duration-150 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Order Again</span>
            </button>
          </div>
        </div>
      )}

      <ItemDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToBag={handleAddToBag}
      />

      <PickupDrawer
        isOpen={isBagOpen}
        activeTab={drawerTab}
        items={cart}
        orders={orders}
        currentUser={currentUser}
        highlightedOrderNumber={highlightedOrderNumber}
        onTabChange={setDrawerTab}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onOrderAgain={handleOrderAgain}
      />

      <AuthModal
        isOpen={isAuthOpen}
        currentUser={currentUser}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onSignOut={handleSignOut}
        onOpenAdminPage={() => {
          setView('admin');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onOpenOrders={() => handleOpenOrders()}
      />
    </div>
  );
}
