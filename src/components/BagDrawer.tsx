import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { PRODUCTS, formatINR, type BagItem, type ProductSize } from '../data/products';

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: number, size: ProductSize, delta: number) => void;
  onRemoveItem: (productId: number, size: ProductSize) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCheckedOut(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detailed = items
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is BagItem & { product: (typeof PRODUCTS)[number] } => entry !== null);

  const subtotal = detailed.reduce(
    (sum, entry) => sum + entry.product.priceValue * entry.quantity,
    0,
  );

  const handleCheckout = () => {
    onClearBag();
    setCheckedOut(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-[rgba(8,2,5,0.82)]"
    >
      <div className="flex h-full w-full max-w-[420px] flex-col border-l border-[#b98355] bg-[#1d0711]">
        <div className="flex items-center justify-between border-b border-[#3a1a26] px-6 py-5">
          <h2 className="font-display text-3xl text-[#e9b98f]">Your bag</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="cursor-pointer border-0 bg-transparent p-1 text-[#f6ece4] opacity-80 hover:text-[#e9b98f] hover:opacity-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {checkedOut ? (
            <div className="py-12 text-center">
              <div className="font-display text-3xl text-[#e9b98f]">
                Thank you for your order
              </div>
              <p className="mt-3 text-sm opacity-80">
                This storefront preview has cleared your bag. No payment was taken.
              </p>
            </div>
          ) : detailed.length === 0 ? (
            <p className="py-12 text-center text-sm opacity-70">Your bag is currently empty.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {detailed.map(({ product, size, quantity }) => (
                <div
                  key={`${product.id}-${size}`}
                  className="flex gap-3.5 border border-[#3a1a26] bg-[#14050c] p-3"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-20 shrink-0 object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-display truncate text-xl leading-tight">
                          {product.name}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id, size)}
                          aria-label={`Remove ${product.name}`}
                          className="cursor-pointer border-0 bg-transparent p-0.5 text-[#d9c3b5] opacity-60 hover:text-[#e9b98f] hover:opacity-100"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="text-xs opacity-65">Size: {size}</div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center border border-[#3a1a26]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, size, -1)}
                          aria-label="Decrease quantity"
                          className="cursor-pointer border-0 bg-transparent px-2 py-1 text-[#f6ece4] hover:text-[#e9b98f]"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="px-2.5 text-xs">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, size, 1)}
                          aria-label="Increase quantity"
                          className="cursor-pointer border-0 bg-transparent px-2 py-1 text-[#f6ece4] hover:text-[#e9b98f]"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="text-sm text-[#e9b98f]">
                        {formatINR(product.priceValue * quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {detailed.length > 0 && !checkedOut && (
          <div className="border-t border-[#3a1a26] bg-[#14050c] px-6 py-5">
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="opacity-75">Subtotal</span>
              <span className="text-lg font-medium text-[#e9b98f]">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="mb-4 text-xs opacity-60">
              {subtotal >= 25000
                ? 'Complimentary insured shipping included.'
                : 'Add ' + formatINR(25000 - subtotal) + ' more for free insured shipping.'}
            </p>
            <button type="button" onClick={handleCheckout} className="btn-aurelle w-full">
              Proceed to checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
