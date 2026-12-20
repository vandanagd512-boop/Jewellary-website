import { useMemo, useRef, type PointerEvent } from 'react';
import type { Product } from '../data/products';

interface ProductCardProps {
  product: Product;
  revealIndex: number;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, revealIndex, onSelect }: ProductCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);

  const sparkles = useMemo(
    () => [
      {
        left: `${18 + ((product.id * 29) % 58)}%`,
        top: `${16 + ((product.id * 37) % 56)}%`,
        delay: `${(product.id * 0.45) % 2.8}s`,
      },
      {
        left: `${24 + ((product.id * 43) % 54)}%`,
        top: `${22 + ((product.id * 19) % 58)}%`,
        delay: `${(product.id * 0.8 + 1.1) % 3}s`,
      },
    ],
    [product.id],
  );

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
    el.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateZ(14px)`;
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(product)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-reveal=""
      style={{ transitionDelay: `${(revealIndex % 4) * 90}ms` }}
      className="card-tilt reveal-item group cursor-pointer border-0 bg-transparent p-0 text-left [transform-style:preserve-3d] transition-transform duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9b98f]"
    >
      <div className="card-glare relative aspect-[4/5] overflow-hidden border border-[#3a1a26] shadow-[0_14px_30px_rgba(0,0,0,0.5)]">
        {product.tag && (
          <span className="absolute left-3 top-3 z-[2] bg-[#e9b98f] px-2.5 py-1 text-[11px] font-medium text-[#2a0a14]">
            {product.tag}
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {sparkles.map((sp, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="sparkle-star"
            style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
          />
        ))}
        <div className="absolute bottom-0 left-0 right-0 z-[2] translate-y-full bg-[#e9b98f] p-3 text-center text-[13px] font-medium text-[#2a0a14] transition-transform duration-350 group-hover:translate-y-0">
          Quick view
        </div>
      </div>
      <div className="font-display mt-3.5 text-2xl text-[#f6ece4]">{product.name}</div>
      <div className="text-[13px] text-[#b98355]" aria-label="Rated 5 out of 5 stars">
        ★★★★★
      </div>
      <div className="text-[#f6ece4]">
        {product.price}
        {product.originalPrice && (
          <s className="ml-2 opacity-50">{product.originalPrice}</s>
        )}
      </div>
    </button>
  );
}
