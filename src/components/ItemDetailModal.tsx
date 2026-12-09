import { useEffect, useState } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import { MenuItem } from '../types';
import { MenuImage } from './MenuImage';

interface ItemDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToBag: (item: MenuItem, selectedOption?: string, priceDelta?: number, quantity?: number) => void;
}

export function ItemDetailModal({ item, onClose, onAddToBag }: ItemDetailModalProps) {
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedChoiceIndex(0);
    setQuantity(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const activeChoice = item.options?.choices[selectedChoiceIndex];
  const unitPrice = item.price + (activeChoice?.priceDelta ?? 0);
  const lineTotal = unitPrice * quantity;

  const handleConfirm = () => {
    onAddToBag(item, activeChoice?.name, activeChoice?.priceDelta ?? 0, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-item-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-canvas border border-hairline rounded-sm shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {item.image && (
          <div className="relative aspect-[16/10] w-full bg-surface overflow-hidden">
            <MenuImage
              src={item.image}
              alt={item.name}
              title={item.name}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close item details"
              className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-canvas/95 text-ink hover:bg-canvas rounded-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs tracking-wide text-muted">
                {item.categoryLabel}
                {item.tag ? ` · ${item.tag}` : ''}
              </p>
              <h3
                id="modal-item-title"
                className="font-serif text-3xl font-medium text-ink mt-1 leading-tight"
              >
                {item.name}
              </h3>
            </div>
            {!item.image && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close item details"
                className="w-10 h-10 flex items-center justify-center border border-hairline text-ink hover:bg-surface rounded-sm transition-colors duration-150 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-pine"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-sm sm:text-base text-muted leading-relaxed mt-4">
            {item.description}
          </p>

          <div className="mt-5 pt-5 border-t border-hairline space-y-2 text-xs text-muted">
            <p>
              <span className="font-medium text-ink">Ingredients: </span>
              {item.ingredients}
            </p>
            {item.allergens && (
              <p>
                <span className="font-medium text-ink">Contains: </span>
                {item.allergens}
              </p>
            )}
          </div>

          {item.options && (
            <div className="mt-6">
              <p className="text-xs font-medium text-ink mb-2.5">{item.options.label}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.options.choices.map((choice, idx) => {
                  const isSelected = idx === selectedChoiceIndex;
                  const delta = choice.priceDelta ?? 0;
                  return (
                    <button
                      key={choice.name}
                      type="button"
                      onClick={() => setSelectedChoiceIndex(idx)}
                      className={`min-h-[42px] px-3.5 py-2 text-left text-sm rounded-sm border transition-colors duration-150 flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine ${
                        isSelected
                          ? 'border-pine bg-pine/5 text-ink font-medium'
                          : 'border-hairline bg-canvas text-muted hover:text-ink hover:border-ink/30'
                      }`}
                    >
                      <span className="truncate">{choice.name}</span>
                      {delta !== 0 && (
                        <span className="text-xs tabular-nums shrink-0">
                          {delta > 0 ? `+$${delta.toFixed(2)}` : `-$${Math.abs(delta).toFixed(2)}`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-7 pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center border border-hairline rounded-sm">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center text-ink hover:bg-surface transition-colors duration-150 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums text-ink">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(12, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center text-ink hover:bg-surface transition-colors duration-150 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={item.available === false}
              onClick={handleConfirm}
              className="flex-1 min-w-[200px] min-h-[44px] px-6 py-2.5 bg-pine hover:bg-pine-hover disabled:bg-muted/40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-sm transition-colors duration-150 cursor-pointer tabular-nums whitespace-nowrap focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
            >
              {item.available === false
                ? 'Sold Out for Today'
                : `Add to Bag · $${lineTotal.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
