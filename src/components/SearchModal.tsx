import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PRODUCTS, type Product } from '../data/products';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchModal({ isOpen, onClose, onSelectProduct }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    inputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tag && p.tag.toLowerCase().includes(q)),
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search collection"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[rgba(8,2,5,0.88)] p-5 pt-20"
    >
      <div className="w-full max-w-[680px] border border-[#b98355] bg-[#1d0711] p-6">
        <div className="flex items-center gap-3 border-b border-[#3a1a26] pb-3">
          <Search size={18} className="shrink-0 text-[#e9b98f]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search necklaces, jhumkas, bridal..."
            className="w-full border-0 bg-transparent text-base text-[#f6ece4] placeholder-[#d9c3b5]/50 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="cursor-pointer border-0 bg-transparent p-1 text-[#f6ece4] opacity-75 hover:opacity-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 grid max-h-[55vh] grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2">
          {matches.length === 0 ? (
            <p className="col-span-full py-6 text-center text-sm opacity-70">
              No pieces matched “{query}”.
            </p>
          ) : (
            matches.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectProduct(product);
                }}
                className="flex cursor-pointer items-center gap-3 border border-[#3a1a26] bg-[#14050c] p-2.5 text-left transition hover:border-[#e9b98f]"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-16 w-14 shrink-0 object-cover"
                />
                <div className="min-w-0">
                  <div className="font-display truncate text-xl text-[#f6ece4]">
                    {product.name}
                  </div>
                  <div className="text-xs opacity-70">{product.category}</div>
                  <div className="text-sm text-[#e9b98f]">{product.price}</div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
