import { FormEvent, useMemo, useState } from 'react';
import { ArrowLeft, LogOut, Plus, Trash2 } from 'lucide-react';
import {
  MenuCategory,
  MenuItem,
  OrderReceipt,
  OrderStatus,
  PublicUser,
  ReservationInquiry,
  UserAccount,
  UserRole,
} from '../types';

type AdminTab = 'orders' | 'menu' | 'reservations' | 'accounts';

interface AdminPageProps {
  currentUser: PublicUser;
  orders: OrderReceipt[];
  menuItems: MenuItem[];
  reservations: ReservationInquiry[];
  accounts: UserAccount[];
  onBackToStorefront: () => void;
  onSignOut: () => void;
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => void;
  onDeleteOrder: (orderNumber: string) => void;
  onAddMenuItem: (item: MenuItem) => void;
  onUpdateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  onDeleteMenuItem: (id: string) => void;
  onUpdateReservationStatus: (id: string, status: ReservationInquiry['status']) => void;
  onDeleteReservation: (id: string) => void;
  onUpdateAccountRole: (id: string, role: UserRole) => void;
  onDeleteAccount: (id: string) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Completed',
];

const CATEGORY_LABELS: Record<Exclude<MenuCategory, 'all'>, string> = {
  viennoiserie: 'Viennoiserie',
  sourdough: 'Sourdough',
  coffee: 'Espresso Bar',
};

export function AdminPage({
  currentUser,
  orders,
  menuItems,
  reservations,
  accounts,
  onBackToStorefront,
  onSignOut,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onUpdateReservationStatus,
  onDeleteReservation,
  onUpdateAccountRole,
  onDeleteAccount,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add menu item form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<MenuCategory, 'all'>>('viennoiserie');
  const [newPrice, setNewPrice] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newIngredients, setNewIngredients] = useState('');
  const [newAllergens, setNewAllergens] = useState('');
  const [menuFormError, setMenuFormError] = useState('');

  // Inline price editing state
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');

  const activeOrderCount = useMemo(
    () => orders.filter((o) => (o.status ?? 'Confirmed') !== 'Completed').length,
    [orders]
  );

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const availableMenuCount = useMemo(
    () => menuItems.filter((m) => m.available !== false).length,
    [menuItems]
  );

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => (o.status ?? 'Confirmed') === orderFilter);
  }, [orders, orderFilter]);

  const handleCreateMenuItem = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number.parseFloat(newPrice);
    if (!newName.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0 || !newDescription.trim()) {
      setMenuFormError('Please provide an item name, a valid price, and a description.');
      return;
    }

    const item: MenuItem = {
      id: `custom_${Date.now().toString(36)}`,
      name: newName.trim(),
      category: newCategory,
      categoryLabel: CATEGORY_LABELS[newCategory],
      price: parsedPrice,
      description: newDescription.trim(),
      ingredients: newIngredients.trim() || 'Prepared fresh in-house daily',
      allergens: newAllergens.trim() || undefined,
      tag: newTag.trim() || undefined,
      available: true,
    };

    onAddMenuItem(item);
    setNewName('');
    setNewPrice('');
    setNewTag('');
    setNewDescription('');
    setNewIngredients('');
    setNewAllergens('');
    setMenuFormError('');
    setShowAddForm(false);
  };

  const commitPriceEdit = (id: string) => {
    const parsed = Number.parseFloat(editingPriceValue);
    if (!Number.isNaN(parsed) && parsed > 0) {
      onUpdateMenuItem(id, { price: parsed });
    }
    setEditingPriceId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="min-h-[40px] inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-pine"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Storefront</span>
            </button>
            <span className="text-hairline hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="font-serif text-xl font-semibold text-ink truncate hidden sm:inline">
              Lark &amp; Crumb Admin
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="text-xs text-muted hidden md:inline whitespace-nowrap">
              Signed in as {currentUser.name}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[40px] px-4 py-2 border border-hairline hover:bg-surface text-xs font-medium text-ink rounded-sm transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-pine"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-12">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
          <div>
            <p className="text-xs text-muted tracking-wide">
              Bakehouse Console · {currentUser.email}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink mt-1.5 text-balance">
              Operations &amp; Counter Management
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface rounded-sm self-start md:self-auto"
          >
            {(
              [
                { id: 'orders', label: `Orders (${orders.length})` },
                { id: 'menu', label: `Menu (${menuItems.length})` },
                { id: 'reservations', label: `Reservations (${reservations.length})` },
                { id: 'accounts', label: `Accounts (${accounts.length})` },
              ] as { id: AdminTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-pine ${
                  activeTab === tab.id
                    ? 'bg-canvas text-ink shadow-xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column Summary Strip */}
        <div className="border-b border-hairline grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-hairline">
          <div className="py-5 sm:px-5 first:pl-0">
            <p className="text-xs text-muted">Active Pickup Orders</p>
            <p className="font-serif text-3xl font-medium text-ink mt-1 tabular-nums">
              {activeOrderCount}
            </p>
          </div>
          <div className="py-5 sm:px-5">
            <p className="text-xs text-muted">Recorded Counter Sales</p>
            <p className="font-serif text-3xl font-medium text-ink mt-1 tabular-nums">
              ${totalRevenue.toFixed(2)}
            </p>
          </div>
          <div className="py-5 sm:px-5">
            <p className="text-xs text-muted">Available Menu Items</p>
            <p className="font-serif text-3xl font-medium text-ink mt-1 tabular-nums">
              {availableMenuCount} / {menuItems.length}
            </p>
          </div>
          <div className="py-5 sm:px-5 last:pr-0">
            <p className="text-xs text-muted">Loaf Reservations</p>
            <p className="font-serif text-3xl font-medium text-ink mt-1 tabular-nums">
              {reservations.length}
            </p>
          </div>
        </div>

        {/* Tab 1: Orders Management */}
        {activeTab === 'orders' && (
          <section className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-medium text-ink">
                Customer Pickup Orders
              </h2>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-surface rounded-sm">
                {(['all', ...ORDER_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderFilter(status)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      orderFilter === status
                        ? 'bg-canvas text-ink shadow-xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {status === 'all' ? 'All Orders' : status}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="py-16 text-center border border-hairline rounded-sm bg-surface/40">
                <p className="font-serif text-2xl text-ink">No matching pickup orders</p>
                <p className="text-sm text-muted mt-1.5">
                  Orders placed from the storefront pickup bag will appear here for preparation and status updates.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const status = order.status ?? 'Confirmed';
                  return (
                    <div
                      key={order.orderNumber}
                      className="border border-hairline rounded-sm bg-canvas p-5 sm:p-6"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-hairline">
                        <div>
                          <p className="text-xs text-muted tabular-nums">
                            Order #{order.orderNumber} · {order.createdAt} · {order.pickupWindow}
                          </p>
                          <h3 className="font-serif text-2xl font-medium text-ink mt-1">
                            {order.customerName}
                          </h3>
                          <p className="text-xs text-muted mt-0.5 tabular-nums">
                            {order.phone}
                            {order.userEmail ? ` · ${order.userEmail}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-base font-semibold text-ink tabular-nums mr-2">
                            ${order.total.toFixed(2)}
                          </span>

                          <select
                            aria-label={`Order status for ${order.orderNumber}`}
                            value={status}
                            onChange={(e) =>
                              onUpdateOrderStatus(order.orderNumber, e.target.value as OrderStatus)
                            }
                            className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-surface border border-hairline rounded-sm text-ink cursor-pointer focus:outline-2 focus:outline-pine"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => onDeleteOrder(order.orderNumber)}
                            aria-label={`Delete order ${order.orderNumber}`}
                            className="min-h-[40px] px-3 py-1.5 border border-hairline hover:bg-surface text-xs text-muted hover:text-ink rounded-sm transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <ul className="mt-4 divide-y divide-hairline">
                        {order.items.map((entry) => (
                          <li
                            key={entry.key}
                            className="py-2 flex items-baseline justify-between gap-4 text-sm"
                          >
                            <span className="text-ink tabular-nums">
                              {entry.quantity} &times; {entry.item.name}
                              {entry.selectedOption ? (
                                <span className="text-muted"> — {entry.selectedOption}</span>
                              ) : null}
                            </span>
                            <span className="text-muted tabular-nums shrink-0">
                              ${(entry.unitPrice * entry.quantity).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Menu Management */}
        {activeTab === 'menu' && (
          <section className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Menu &amp; Daily Availability
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Changes sync directly with the public storefront counter.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="min-h-[42px] px-4 py-2 bg-pine hover:bg-pine-hover text-white text-xs font-medium rounded-sm transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{showAddForm ? 'Close Form' : 'Add Menu Item'}</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleCreateMenuItem}
                className="p-6 bg-surface/70 border border-hairline rounded-sm space-y-4"
              >
                <h3 className="font-serif text-xl font-medium text-ink">New Counter Item</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="new-item-name" className="block text-xs font-medium text-ink mb-1.5">
                      Item Name
                    </label>
                    <input
                      id="new-item-name"
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Pistachio Bostock"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-item-category" className="block text-xs font-medium text-ink mb-1.5">
                      Category
                    </label>
                    <select
                      id="new-item-category"
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value as Exclude<MenuCategory, 'all'>)
                      }
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                    >
                      <option value="viennoiserie">Viennoiserie</option>
                      <option value="sourdough">Sourdough</option>
                      <option value="coffee">Coffee &amp; Matcha</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="new-item-price" className="block text-xs font-medium text-ink mb-1.5">
                      Price ($)
                    </label>
                    <input
                      id="new-item-price"
                      type="number"
                      step="0.25"
                      min="0.50"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder="6.00"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink tabular-nums focus:outline-2 focus:outline-pine"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="new-item-desc" className="block text-xs font-medium text-ink mb-1.5">
                    Description
                  </label>
                  <input
                    id="new-item-desc"
                    type="text"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Twice-baked brioche soaked in orange blossom syrup with roasted pistachio cream."
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="new-item-ing" className="block text-xs font-medium text-ink mb-1.5">
                      Ingredients
                    </label>
                    <input
                      id="new-item-ing"
                      type="text"
                      value={newIngredients}
                      onChange={(e) => setNewIngredients(e.target.value)}
                      placeholder="Brioche, pistachio frangipane, orange blossom"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-item-allergens" className="block text-xs font-medium text-ink mb-1.5">
                      Allergens (Optional)
                    </label>
                    <input
                      id="new-item-allergens"
                      type="text"
                      value={newAllergens}
                      onChange={(e) => setNewAllergens(e.target.value)}
                      placeholder="Wheat, Dairy, Tree Nuts"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-item-tag" className="block text-xs font-medium text-ink mb-1.5">
                      Note Tag (Optional)
                    </label>
                    <input
                      id="new-item-tag"
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Weekend Special"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink focus:outline-2 focus:outline-pine"
                    />
                  </div>
                </div>

                {menuFormError && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {menuFormError}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 bg-pine hover:bg-pine-hover text-white text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer"
                  >
                    Save to Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="min-h-[42px] px-4 py-2 border border-hairline text-xs font-medium text-muted hover:text-ink rounded-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="border border-hairline rounded-sm divide-y divide-hairline bg-canvas">
              {menuItems.map((item) => {
                const isAvailable = item.available !== false;
                const isEditingPrice = editingPriceId === item.id;
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-muted">
                        {item.categoryLabel}
                        {item.tag ? ` · ${item.tag}` : ''} ·{' '}
                        <span className={isAvailable ? 'text-pine font-medium' : 'text-red-700 font-medium'}>
                          {isAvailable ? 'Available' : 'Sold Out'}
                        </span>
                      </p>
                      <p className="font-serif text-xl font-medium text-ink mt-0.5 truncate">
                        {item.name}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {isEditingPrice ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="0.25"
                            min="0.50"
                            value={editingPriceValue}
                            onChange={(e) => setEditingPriceValue(e.target.value)}
                            aria-label={`New price for ${item.name}`}
                            className="w-20 min-h-[36px] px-2.5 py-1 text-xs bg-canvas border border-pine rounded-sm tabular-nums text-ink"
                          />
                          <button
                            type="button"
                            onClick={() => commitPriceEdit(item.id)}
                            className="min-h-[36px] px-3 py-1 bg-pine text-white text-xs font-medium rounded-sm cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPriceId(item.id);
                            setEditingPriceValue(item.price.toFixed(2));
                          }}
                          title="Click to edit price"
                          className="min-h-[36px] px-3 py-1 border border-hairline hover:border-ink/40 text-xs font-medium text-ink rounded-sm tabular-nums cursor-pointer"
                        >
                          ${item.price.toFixed(2)}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onUpdateMenuItem(item.id, { available: !isAvailable })}
                        className="min-h-[36px] px-3 py-1 border border-hairline hover:bg-surface text-xs font-medium text-ink rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                      >
                        {isAvailable ? 'Mark Sold Out' : 'Restock'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteMenuItem(item.id)}
                        aria-label={`Remove ${item.name} from menu`}
                        className="min-h-[36px] px-2.5 py-1 border border-hairline hover:bg-surface text-xs text-muted hover:text-ink rounded-sm transition-colors duration-150 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Tab 3: Whole-Loaf & Gathering Reservations */}
        {activeTab === 'reservations' && (
          <section className="mt-8 space-y-6">
            <h2 className="font-serif text-2xl font-medium text-ink">
              Whole-Loaf &amp; Gathering Requests
            </h2>

            {reservations.length === 0 ? (
              <div className="py-16 text-center border border-hairline rounded-sm bg-surface/40">
                <p className="font-serif text-2xl text-ink">No reservation inquiries yet</p>
                <p className="text-sm text-muted mt-1.5">
                  Requests submitted via the Visit &amp; Reserve Whole Loaves form will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reservations.map((res) => (
                  <div
                    key={res.id}
                    className="border border-hairline rounded-sm bg-canvas p-5 sm:p-6 flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-muted tabular-nums">
                        Requested for {res.date} · Submitted {res.createdAt}
                      </p>
                      <h3 className="font-serif text-2xl font-medium text-ink mt-1">
                        {res.name}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">{res.email}</p>
                      <p className="text-sm text-ink leading-relaxed mt-3 max-w-2xl">
                        {res.notes}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        aria-label={`Reservation status for ${res.name}`}
                        value={res.status}
                        onChange={(e) =>
                          onUpdateReservationStatus(
                            res.id,
                            e.target.value as ReservationInquiry['status']
                          )
                        }
                        className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-surface border border-hairline rounded-sm text-ink cursor-pointer focus:outline-2 focus:outline-pine"
                      >
                        <option value="New">New</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Declined">Declined</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onDeleteReservation(res.id)}
                        aria-label={`Delete inquiry from ${res.name}`}
                        className="min-h-[40px] px-3 py-1.5 border border-hairline hover:bg-surface text-xs text-muted hover:text-ink rounded-sm transition-colors duration-150 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 4: Accounts Management */}
        {activeTab === 'accounts' && (
          <section className="mt-8 space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-medium text-ink">
                Registered Users &amp; Staff Admins
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Promote customer accounts to admin or manage staff access.
              </p>
            </div>

            <div className="border border-hairline rounded-sm divide-y divide-hairline bg-canvas">
              {accounts.map((acc) => {
                const isSelf = acc.id === currentUser.id;
                return (
                  <div
                    key={acc.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-muted">
                        {acc.role === 'admin' ? 'Admin / Staff' : 'Customer'} · Joined {acc.createdAt}
                        {isSelf ? ' · Current Session' : ''}
                      </p>
                      <p className="font-serif text-xl font-medium text-ink mt-0.5">
                        {acc.name}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{acc.email}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        aria-label={`Role for ${acc.name}`}
                        value={acc.role}
                        disabled={isSelf}
                        onChange={(e) => onUpdateAccountRole(acc.id, e.target.value as UserRole)}
                        className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-surface border border-hairline rounded-sm text-ink disabled:opacity-60 cursor-pointer focus:outline-2 focus:outline-pine"
                      >
                        <option value="user">Customer</option>
                        <option value="admin">Admin</option>
                      </select>

                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => onDeleteAccount(acc.id)}
                          aria-label={`Remove account ${acc.name}`}
                          className="min-h-[40px] px-3 py-1.5 border border-hairline hover:bg-surface text-xs text-muted hover:text-ink rounded-sm transition-colors duration-150 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
