import { FormEvent, useEffect, useState } from 'react';
import { X, Minus, Plus, Check, Trash2, RotateCcw, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { CartItem, OrderReceipt, PublicUser } from '../types';

export type DrawerTab = 'bag' | 'orders';

interface PickupDrawerProps {
  isOpen: boolean;
  activeTab: DrawerTab;
  items: CartItem[];
  orders: OrderReceipt[];
  currentUser: PublicUser | null;
  highlightedOrderNumber: string | null;
  onTabChange: (tab: DrawerTab) => void;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (receipt: OrderReceipt) => void;
  onOrderAgain: (order: OrderReceipt) => void;
}

const PICKUP_WINDOWS = [
  'Ready in 15 mins',
  'Ready in 30 mins',
  'Tomorrow 8:00 AM',
  'Tomorrow 9:30 AM',
];

function downloadBillText(order: OrderReceipt) {
  const lines = [
    'LARK & CRUMB — ARTISANAL BAKERY & ESPRESSO BAR',
    '214 Mercer Street, Portland, OR 97209 · (503) 555-0194',
    '--------------------------------------------------',
    `COUNTER PICKUP BILL #${order.orderNumber}`,
    `Placed: ${order.createdAt}`,
    `Pickup: ${order.pickupWindow}`,
    `Guest:  ${order.customerName} (${order.phone})`,
    '--------------------------------------------------',
    ...order.items.map((entry) => {
      const optionText = entry.selectedOption ? ` (${entry.selectedOption})` : '';
      const lineAmt = (entry.unitPrice * entry.quantity).toFixed(2);
      return `${entry.quantity}x ${entry.item.name}${optionText} — $${lineAmt}`;
    }),
    '--------------------------------------------------',
    `Subtotal:        $${order.subtotal.toFixed(2)}`,
    `Tax (8%):        $${order.tax.toFixed(2)}`,
    `Total Due:       $${order.total.toFixed(2)} (Pay at Counter)`,
    '--------------------------------------------------',
    'Thank you for supporting small-batch baking.',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `lark-and-crumb-bill-${order.orderNumber.toLowerCase()}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function OrderBillCard({
  order,
  defaultExpanded,
  onOrderAgain,
}: {
  order: OrderReceipt;
  defaultExpanded: boolean;
  onOrderAgain: (order: OrderReceipt) => void;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  useEffect(() => {
    if (defaultExpanded) setExpanded(true);
  }, [defaultExpanded]);

  return (
    <div className="bg-surface/70 border border-hairline rounded-sm p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-muted tabular-nums">
            Order #{order.orderNumber} · {order.createdAt}
          </p>
          <p className="font-serif text-xl font-medium text-ink mt-0.5">
            {order.pickupWindow}
          </p>
          <p className="text-xs text-muted mt-1">
            {order.customerName} · {order.phone} · Pay at Counter
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="text-base font-semibold text-ink tabular-nums">
            ${order.total.toFixed(2)}
          </span>
          <p className="text-xs text-pine font-medium mt-0.5">
            {order.status ?? 'Confirmed'}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors duration-150 cursor-pointer"
        >
          <span>{expanded ? 'Hide Bill' : `View Bill (${order.items.length} items)`}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadBillText(order)}
            className="min-h-[36px] px-3 py-1.5 border border-hairline bg-canvas text-xs font-medium text-ink hover:bg-surface rounded-sm transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Bill</span>
          </button>

          <button
            type="button"
            onClick={() => onOrderAgain(order)}
            className="min-h-[36px] px-3.5 py-1.5 bg-pine hover:bg-pine-hover text-white text-xs font-medium rounded-sm transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Order Again</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-hairline bg-canvas border rounded-sm p-4">
          <div className="flex items-center justify-between text-xs text-muted pb-2 border-b border-hairline">
            <span>Counter Receipt · # {order.orderNumber}</span>
            <span>Lark &amp; Crumb</span>
          </div>

          <ul className="divide-y divide-hairline">
            {order.items.map((entry) => (
              <li
                key={entry.key}
                className="py-2.5 flex items-baseline justify-between gap-4 text-xs sm:text-sm"
              >
                <div>
                  <span className="text-ink font-medium tabular-nums">
                    {entry.quantity} &times; {entry.item.name}
                  </span>
                  {entry.selectedOption && (
                    <p className="text-xs text-muted mt-0.5">{entry.selectedOption}</p>
                  )}
                </div>
                <span className="text-ink tabular-nums shrink-0">
                  ${(entry.unitPrice * entry.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 pt-3 border-t border-hairline space-y-1 text-xs">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Tax (8%)</span>
              <span className="tabular-nums">${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-ink font-semibold pt-2 border-t border-hairline text-sm">
              <span>Total Bill (Pay at Counter)</span>
              <span className="tabular-nums">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PickupDrawer({
  isOpen,
  activeTab,
  items,
  orders,
  currentUser,
  highlightedOrderNumber,
  onTabChange,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onOrderAgain,
}: PickupDrawerProps) {
  const [pickupWindow, setPickupWindow] = useState(PICKUP_WINDOWS[0]);
  const [customerName, setCustomerName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [latestReceipt, setLatestReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (currentUser?.name && !customerName) {
      setCustomerName(currentUser.name);
    }
  }, [currentUser?.name, customerName]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (items.length > 0 && latestReceipt) {
      setLatestReceipt(null);
    }
  }, [items.length, latestReceipt]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;
  const bagCount = items.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your name for the pickup counter.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setError('Please enter a mobile number for your ready alert.');
      return;
    }
    setError('');

    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newReceipt: OrderReceipt = {
      orderNumber: `LC-${Math.floor(400 + Math.random() * 599)}`,
      createdAt: `Today at ${formattedTime}`,
      customerName: customerName.trim(),
      phone: phone.trim(),
      pickupWindow,
      items: [...items],
      subtotal,
      tax,
      total,
      status: 'Confirmed',
      userEmail: currentUser?.email,
    };

    setLatestReceipt(newReceipt);
    onPlaceOrder(newReceipt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Counter pickup bag and orders"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-canvas h-full flex flex-col border-l border-hairline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 h-16 flex items-center justify-between border-b border-hairline shrink-0">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {activeTab === 'orders'
              ? 'Your Orders'
              : latestReceipt
              ? 'Pickup Bill'
              : 'Counter Pickup'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pickup drawer"
            className="w-10 h-10 flex items-center justify-center text-muted hover:text-ink transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Segmented Tabs */}
        <div className="px-6 py-3 border-b border-hairline bg-surface/50 shrink-0">
          <div className="grid grid-cols-2 gap-1 p-1 bg-surface rounded-sm">
            <button
              type="button"
              onClick={() => onTabChange('bag')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer tabular-nums whitespace-nowrap ${
                activeTab === 'bag'
                  ? 'bg-canvas text-ink shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {bagCount > 0 ? `Pickup Bag (${bagCount})` : 'Pickup Bag'}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('orders')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer tabular-nums whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-canvas text-ink shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {orders.length > 0 ? `Your Orders (${orders.length})` : 'Your Orders'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'orders' ? (
            orders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <p className="font-serif text-2xl text-ink">No pickup orders yet</p>
                <p className="text-sm text-muted mt-2 max-w-xs leading-relaxed">
                  Once you place a pickup order, your itemized counter bill and one-tap reorder history will appear here.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 min-h-[42px] px-5 py-2 border border-hairline text-sm font-medium text-ink hover:bg-surface rounded-sm transition-colors duration-150 cursor-pointer"
                >
                  Explore Today&apos;s Menu
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order, index) => (
                  <OrderBillCard
                    key={order.orderNumber}
                    order={order}
                    defaultExpanded={
                      highlightedOrderNumber
                        ? order.orderNumber === highlightedOrderNumber
                        : index === 0
                    }
                    onOrderAgain={(selected) => {
                      onOrderAgain(selected);
                      onTabChange('bag');
                    }}
                  />
                ))}
              </div>
            )
          ) : latestReceipt ? (
            <div className="space-y-6">
              <div className="p-5 bg-surface border border-hairline rounded-sm">
                <div className="flex items-center gap-2 text-pine font-medium text-sm">
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="tabular-nums">
                    Bill #{latestReceipt.orderNumber} · Confirmed
                  </span>
                </div>
                <p className="font-serif text-2xl text-ink mt-2">
                  Thank you, {latestReceipt.customerName}.
                </p>
                <p className="text-sm text-muted mt-1 leading-relaxed">
                  Scheduled for{' '}
                  <strong className="text-ink font-medium">{latestReceipt.pickupWindow}</strong> at
                  214 Mercer Street. Ready alert will be texted to {latestReceipt.phone}.
                </p>
              </div>

              <div className="border border-hairline rounded-sm p-5 bg-canvas">
                <div className="flex items-center justify-between text-xs text-muted pb-2.5 border-b border-hairline">
                  <span className="tabular-nums">Counter Bill #{latestReceipt.orderNumber}</span>
                  <span>{latestReceipt.createdAt}</span>
                </div>

                <ul className="divide-y divide-hairline">
                  {latestReceipt.items.map((entry) => (
                    <li
                      key={entry.key}
                      className="py-3 flex items-baseline justify-between gap-4 text-sm"
                    >
                      <div>
                        <span className="text-ink font-medium tabular-nums">
                          {entry.quantity} &times; {entry.item.name}
                        </span>
                        {entry.selectedOption && (
                          <p className="text-xs text-muted mt-0.5">{entry.selectedOption}</p>
                        )}
                      </div>
                      <span className="text-ink tabular-nums shrink-0">
                        ${(entry.unitPrice * entry.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-4 border-t border-hairline space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">${latestReceipt.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Tax (8%)</span>
                    <span className="tabular-nums">${latestReceipt.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-ink font-semibold pt-2 border-t border-hairline">
                    <span>Total Bill (Pay at Counter)</span>
                    <span className="tabular-nums">${latestReceipt.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => downloadBillText(latestReceipt)}
                  className="min-h-[44px] px-4 py-2.5 border border-hairline hover:bg-surface text-ink text-sm font-medium rounded-sm transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Save Bill</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOrderAgain(latestReceipt);
                    setLatestReceipt(null);
                  }}
                  className="min-h-[44px] px-4 py-2.5 bg-pine hover:bg-pine-hover text-white text-sm font-medium rounded-sm transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Order Again</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLatestReceipt(null);
                  onTabChange('orders');
                }}
                className="w-full min-h-[40px] text-xs font-medium text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                View All Saved Orders ({orders.length})
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-serif text-2xl text-ink">Your pickup bag is empty</p>
              <p className="text-sm text-muted mt-2 max-w-xs leading-relaxed">
                Select loaves, morning pastries, or espresso drinks from the daily menu to reserve for counter pickup.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-5 py-2 border border-hairline text-sm font-medium text-ink hover:bg-surface rounded-sm transition-colors duration-150 cursor-pointer"
                >
                  Browse Menu
                </button>
                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onTabChange('orders')}
                    className="min-h-[42px] px-5 py-2 bg-pine hover:bg-pine-hover text-white text-sm font-medium rounded-sm transition-colors duration-150 cursor-pointer"
                  >
                    Your Orders ({orders.length})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-hairline">
                {items.map((entry) => (
                  <li key={entry.key} className="py-4 first:pt-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-ink">{entry.item.name}</p>
                        {entry.selectedOption && (
                          <p className="text-xs text-muted mt-0.5">{entry.selectedOption}</p>
                        )}
                        <p className="text-xs text-muted mt-1 tabular-nums">
                          ${entry.unitPrice.toFixed(2)} each
                        </p>
                      </div>
                      <span className="text-sm font-medium text-ink tabular-nums shrink-0">
                        ${(entry.unitPrice * entry.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-hairline rounded-sm">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(entry.key, -1)}
                          aria-label={`Decrease quantity of ${entry.item.name}`}
                          className="w-9 h-9 flex items-center justify-center text-ink hover:bg-surface transition-colors duration-150 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-medium tabular-nums text-ink">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(entry.key, 1)}
                          aria-label={`Increase quantity of ${entry.item.name}`}
                          className="w-9 h-9 flex items-center justify-center text-ink hover:bg-surface transition-colors duration-150 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(entry.key)}
                        aria-label={`Remove ${entry.item.name}`}
                        className="min-h-[36px] px-2 flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors duration-150 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <form id="pickup-checkout-form" onSubmit={handleCheckout} className="space-y-4 pt-4 border-t border-hairline">
                <div>
                  <label className="block text-xs font-medium text-ink mb-2">
                    Pickup Time
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PICKUP_WINDOWS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setPickupWindow(slot)}
                        className={`min-h-[40px] px-3 py-2 text-xs rounded-sm border transition-colors duration-150 cursor-pointer whitespace-nowrap truncate ${
                          pickupWindow === slot
                            ? 'border-pine bg-pine/5 text-ink font-medium'
                            : 'border-hairline text-muted hover:text-ink'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="pickup-name" className="block text-xs font-medium text-ink mb-1.5">
                    Name for Pickup
                  </label>
                  <input
                    id="pickup-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Claire Bennett"
                    className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                  />
                </div>

                <div>
                  <label htmlFor="pickup-phone" className="block text-xs font-medium text-ink mb-1.5">
                    Mobile Number (for ready text)
                  </label>
                  <input
                    id="pickup-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(503) 555-0142"
                    className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {error}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {activeTab === 'bag' && !latestReceipt && items.length > 0 && (
          <div className="px-6 py-5 border-t border-hairline bg-surface/60 shrink-0 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Tax (8%)</span>
                <span className="tabular-nums">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-ink font-semibold pt-2 border-t border-hairline">
                <span>Total Bill (Pay at Counter)</span>
                <span className="tabular-nums">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="pickup-checkout-form"
              className="w-full min-h-[44px] px-6 py-2.5 bg-pine hover:bg-pine-hover text-white text-sm font-medium rounded-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
            >
              Place Pickup Order · ${total.toFixed(2)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
