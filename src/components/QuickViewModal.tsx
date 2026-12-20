import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SIZES, type Product, type ProductSize } from '../data/products';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, size: ProductSize) => void;
}

export function QuickViewModal({ product, onClose, onAddToBag }: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<ProductSize>('Small');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedSize('Small');
    setAdded(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToBag(product, selectedSize);
    setAdded(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(8,2,5,0.88)] p-5"
    >
      <div className="grid max-h-[90vh] w-full max-w-[900px] grid-cols-1 overflow-auto border border-[#b98355] bg-[#1d0711] md:grid-cols-2">
        <div className="min-h-[260px] md:min-h-[380px]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative p-7 md:p-[34px]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute right-5 top-5 cursor-pointer border-0 bg-transparent p-1 text-[#f6ece4] opacity-80 transition hover:text-[#e9b98f] hover:opacity-100"
          >
            <X size={24} />
          </button>
          <div className="text-[13px] text-[#b98355]">★★★★★ 128 reviews</div>
          <h2 id="quick-view-title" className="font-display mt-1 pr-8 text-[38px]">
            {product.name}
          </h2>
          <p className="my-3 text-[15px] opacity-80">
            Handcrafted in 22k gold with hand-set stones. Insured delivery and a lifetime polish are included.
          </p>
          <div className="text-[22px]">
            {product.price}
            {product.originalPrice && (
              <s className="ml-2 text-base opacity-50">{product.originalPrice}</s>
            )}
          </div>
          <div className="my-4 flex gap-2" role="group" aria-label="Select size">
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setSelectedSize(size);
                  setAdded(false);
                }}
                className={`cursor-pointer border px-4 py-2 text-[13px] transition ${
                  selectedSize === size
                    ? 'border-[#e9b98f] bg-[#e9b98f] font-medium text-[#2a0a14]'
                    : 'border-[#5a3a3a] bg-transparent text-[#f6ece4] hover:border-[#e9b98f]'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleAdd} className="btn-aurelle">
            {added ? 'Added to bag' : 'Add to bag'}
          </button>
        </div>
      </div>
    </div>
  );
}
