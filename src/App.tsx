import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { EditorialStack } from './components/EditorialStack';
import { FlythroughGallery } from './components/FlythroughGallery';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchModal } from './components/SearchModal';
import {
  CATEGORY_TILES,
  FILTER_TYPES,
  PRODUCTS,
  REVIEWS,
  type BagItem,
  type Product,
  type ProductCategory,
  type ProductSize,
} from './data/products';

const BAG_STORAGE_KEY = 'aurelle_bag_v1';
const MARQUEE_PHRASE = 'Rose gold ✦ Rubies ✦ Emeralds ✦ Handmade in Bengaluru ✦ ';

function loadStoredBag(): BagItem[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState<'All' | ProductCategory>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bag, setBag] = useState<BagItem[]>(() => loadStoredBag());
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const glowRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors in restricted frames.
    }
  }, [bag]);

  const totalBagItems = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag],
  );

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'All') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    const isFine =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;
    if (!isFine) return;

    const handleMove = (e: PointerEvent) => {
      const el = glowRef.current;
      if (!el) return;
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
    };
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  useEffect(() => {
    const container = rootRef.current;
    if (!container) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add('is-visible');
          io.unobserve(el);
          window.setTimeout(() => {
            el.classList.remove('reveal-item', 'is-visible');
            el.style.transitionDelay = '';
          }, 1500);
        });
      },
      { threshold: 0.12 },
    );

    targets.forEach((el) => {
      if (el.classList.contains('reveal-item')) {
        io.observe(el);
      }
    });

    return () => io.disconnect();
  }, [activeFilter]);

  const jumpToCategory = (category: 'All' | ProductCategory) => {
    setActiveFilter(category);
    const shopEl = document.getElementById('shop');
    shopEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToBag = (product: Product, size: ProductSize) => {
    setBag((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.size === size,
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { productId: product.id, size, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (
    productId: number,
    size: ProductSize,
    delta: number,
  ) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: number, size: ProductSize) => {
    setBag((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size)),
    );
  };

  const handleNewsletter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-[#14050c] text-[#f6ece4]">
      <div className="bg-[#e9b98f] px-4 py-2 text-center text-[13px] text-[#2a0a14]">
        Free insured shipping on orders above ₹25,000
      </div>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#3a1a26] bg-[rgba(20,5,12,0.96)] px-[5vw] py-3.5">
        <a
          href="#fly"
          className="font-display text-[30px] text-[#e9b98f] no-underline"
        >
          Aurelle
        </a>
        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="m-0 flex list-none gap-[26px] p-0 text-sm">
            <li>
              <button
                type="button"
                onClick={() => jumpToCategory('All')}
                className="cursor-pointer border-0 bg-transparent p-0 text-inherit opacity-85 transition hover:text-[#e9b98f] hover:opacity-100"
              >
                New in
              </button>
            </li>
            {(['Necklaces', 'Earrings', 'Bangles', 'Bridal'] as ProductCategory[]).map(
              (cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => jumpToCategory(cat)}
                    className="cursor-pointer border-0 bg-transparent p-0 text-inherit opacity-85 transition hover:text-[#e9b98f] hover:opacity-100"
                  >
                    {cat}
                  </button>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="flex items-center gap-4 text-sm">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="cursor-pointer border-0 bg-transparent p-0 text-inherit opacity-90 transition hover:text-[#e9b98f] hover:opacity-100"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="cursor-pointer border-0 bg-transparent p-0 text-inherit opacity-90 transition hover:text-[#e9b98f] hover:opacity-100"
          >
            Bag ({totalBagItems})
          </button>
        </div>
      </header>

      <main>
        <FlythroughGallery onSelectProduct={setSelectedProduct} />

        <div className="overflow-hidden whitespace-nowrap bg-[#e9b98f] py-3 font-[Cormorant_Garamond,Georgia,serif] text-[22px] font-semibold text-[#2a0a14]">
          <div className="marquee-track">
            {MARQUEE_PHRASE.repeat(8)}
          </div>
        </div>

        <section className="px-[5vw] py-20">
          <div className="mb-9 text-center">
            <h2 className="font-display text-[clamp(34px,4.5vw,54px)]">
              Shop by category
            </h2>
            <p className="mt-1.5 opacity-65">Find the piece for the moment.</p>
          </div>
          <div className="grid grid-cols-2 gap-[18px] md:grid-cols-4">
            {CATEGORY_TILES.map((cat, idx) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => jumpToCategory(cat.label)}
                data-reveal=""
                style={{ transitionDelay: `${(idx % 4) * 90}ms` }}
                className="reveal-item group relative aspect-[3/4] cursor-pointer overflow-hidden border border-[#3a1a26] bg-transparent p-0 text-left"
              >
                <img
                  src={cat.image}
                  alt={cat.label}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-900 group-hover:scale-110"
                />
                <span
                  aria-hidden="true"
                  className="sparkle-star"
                  style={{
                    left: `${22 + idx * 14}%`,
                    top: `${24 + (idx % 2) * 18}%`,
                    animationDelay: `${idx * 0.65}s`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="sparkle-star"
                  style={{
                    left: `${58 - idx * 8}%`,
                    top: `${46 + (idx % 2) * 14}%`,
                    animationDelay: `${idx * 0.65 + 1.4}s`,
                  }}
                />
                <span className="font-display absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[rgba(20,5,12,0.9)] to-transparent px-4 pb-4 pt-12 text-[26px] text-[#f6ece4]">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section id="shop" className="px-[5vw] pb-20 pt-2.5">
          <div className="mb-9 text-center">
            <h2 className="font-display text-[clamp(34px,4.5vw,54px)]">
              The collection
            </h2>
            <p className="mt-1.5 opacity-65">Tap a piece for a closer look.</p>
          </div>
          <div
            className="mb-[34px] flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="Filter collection"
          >
            {FILTER_TYPES.map((type) => {
              const active = activeFilter === type;
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(type)}
                  className={`cursor-pointer border px-[22px] py-[9px] text-[13px] transition ${
                    active
                      ? 'border-[#e9b98f] bg-[#e9b98f] text-[#2a0a14]'
                      : 'border-[#5a3a3a] bg-transparent text-[#f6ece4] hover:border-[#e9b98f] hover:bg-[#e9b98f] hover:text-[#2a0a14]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-6 [perspective:1200px] md:grid-cols-4">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={`${activeFilter}-${product.id}`}
                product={product}
                revealIndex={idx}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        </section>

        <section
          id="story"
          className="grid grid-cols-1 items-center gap-10 bg-[#1d0711] px-[5vw] py-[90px] md:grid-cols-2"
        >
          <div>
            <h2 className="font-display text-[clamp(36px,4.5vw,60px)]">
              Every piece is made by hand
            </h2>
            <p className="my-5 max-w-[420px] opacity-85">
              Our artisans in Bengaluru set each stone and finish every curve of gold by
              hand, so no two pieces are alike. Nothing leaves the workshop until it is
              perfect.
            </p>
            <button
              type="button"
              onClick={() => jumpToCategory('Bridal')}
              className="btn-aurelle"
            >
              Our story
            </button>
          </div>
          <EditorialStack />
        </section>

        <section className="grid grid-cols-2 gap-[18px] bg-[#5c1026] px-[5vw] py-9 text-center text-sm md:grid-cols-4">
          {[
            ['Certified stones', 'Hallmarked and graded'],
            ['Free insured shipping', 'Above ₹25,000'],
            ['30-day returns', 'No questions asked'],
            ['Lifetime polish', 'At any store'],
          ].map(([title, sub], idx) => (
            <div
              key={title}
              data-reveal=""
              style={{ transitionDelay: `${(idx % 4) * 90}ms` }}
              className="reveal-item"
            >
              <div className="font-display text-[21px] text-[#e9b98f]">{title}</div>
              <div>{sub}</div>
            </div>
          ))}
        </section>

        <section className="px-[5vw] py-20">
          <div className="mb-9 text-center">
            <h2 className="font-display text-[clamp(34px,4.5vw,54px)]">
              Loved by our customers
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-[22px] md:grid-cols-3">
            {REVIEWS.map((review, idx) => (
              <div
                key={review.author}
                data-reveal=""
                style={{ transitionDelay: `${(idx % 4) * 90}ms` }}
                className="reveal-item border border-[#3a1a26] bg-[#1d0711] p-7"
              >
                <span className="text-[13px] text-[#b98355]" aria-label="5 stars">
                  ★★★★★
                </span>
                <q className="my-3 block font-[Cormorant_Garamond,Georgia,serif] text-[22px] font-medium italic leading-snug">
                  {review.quote}
                </q>
                <small className="opacity-80">{review.author}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#1d0711] px-[5vw] py-[60px] text-center">
          <h2 className="font-display text-[40px]">First access to new designs</h2>
          {subscribed ? (
            <p className="mt-4 text-sm text-[#e9b98f]">
              You are on the list. Watch your inbox for our next release.
            </p>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-4 inline-flex flex-wrap justify-center gap-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                aria-label="Your email"
                className="min-w-[260px] border border-[#3a1a26] bg-[#2a1018] px-6 py-3.5 text-left text-sm text-[#f6ece4] placeholder-[#d9c3b5]/60 outline-none focus:border-[#e9b98f]"
              />
              <button type="submit" className="btn-aurelle">
                Join the list
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="bg-[#0b0206] px-[5vw] pb-[22px] pt-[50px] text-sm text-[#d9c3b5]">
        <div className="mb-7 grid grid-cols-1 gap-[26px] md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <div className="font-display mb-2.5 text-[30px] text-[#e9b98f]">
              Aurelle
            </div>
            Fine jewellery, made to be kept.
          </div>
          <div>
            <div className="font-display mb-1.5 text-xl text-white">Shop</div>
            <ul className="m-0 list-none p-0">
              {(['Necklaces', 'Earrings', 'Bangles', 'Rings'] as ProductCategory[]).map(
                (cat) => (
                  <li key={cat} className="my-1.5 opacity-80">
                    <button
                      type="button"
                      onClick={() => jumpToCategory(cat)}
                      className="cursor-pointer border-0 bg-transparent p-0 text-inherit hover:text-[#e9b98f]"
                    >
                      {cat}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>
          <div>
            <div className="font-display mb-1.5 text-xl text-white">Help</div>
            <ul className="m-0 list-none p-0">
              {['Shipping', 'Returns', 'Size guide', 'Contact'].map((label) => (
                <li key={label} className="my-1.5 opacity-80">
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-display mb-1.5 text-xl text-white">Company</div>
            <ul className="m-0 list-none p-0">
              {['About', 'Certification', 'Stores'].map((label) => (
                <li key={label} className="my-1.5 opacity-80">
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-[#3a1a26] pt-4 text-xs">
          <span>© 2026 Aurelle Jewellery · Photos from Unsplash</span>
          <span>UI Challenge · ASIA26</span>
        </div>
      </footer>

      <div ref={glowRef} aria-hidden="true" className="cursor-glow hidden [@media(pointer:fine)]:block" />

      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      <BagDrawer
        isOpen={bagOpen}
        items={bag}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBag([])}
      />
    </div>
  );
}
