import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Leaf } from 'lucide-react';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'data:image/svg+xml,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#F6E2D3"/>
  <text x="200" y="140" text-anchor="middle" font-family="sans-serif" font-size="48" fill="#C76D45">🧁</text>
  <text x="200" y="180" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#81766E">Image coming soon</text>
</svg>`);

export default function ProductCard({ product, compact = false, priority = false }) {
  const { addItem, removeItem, getItemQuantity, updateQuantity } = useCart();
  const [imgError, setImgError] = useState(false);
  const quantity = getItemQuantity(product.id);
  const cardImage = product.image.replace(/\.webp$/i, '-card.webp');
  const isCake = product.category === 'cakes';

  const handleAdd = (event) => {
    event.preventDefault();
    if (product.available) addItem(product);
  };

  const handleIncrement = (event) => {
    event.preventDefault();
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = (event) => {
    event.preventDefault();
    if (quantity <= 1) removeItem(product.id);
    else updateQuantity(product.id, quantity - 1);
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <article
      className={`product-card-enter group flex h-full flex-col overflow-hidden rounded-[24px] border border-[#e9e2d6] bg-white shadow-[0_8px_24px_rgba(32,33,29,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(32,33,29,0.12)] ${
        !product.available ? 'opacity-60' : ''
      }`}
    >
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#faf7f0] to-[#f0e9dc]"
        aria-label={`View ${product.name}, ₹${product.price}`}
      >
        <img
          src={imgError ? FALLBACK_IMAGE : cardImage}
          alt={product.name}
          width="640"
          height="480"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {!isCake && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/15 to-transparent" />
        )}
        {!product.available && !isCake && (
          <div className="absolute inset-0 flex items-center justify-center bg-dark/40">
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-dark">
              Currently unavailable
            </span>
          </div>
        )}
        {discountPercent && !isCake && (
          <span className="absolute left-3 top-3 rounded-full bg-terracotta px-2.5 py-1 text-[10px] font-bold text-dark shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        {product.isVeg && !isCake && (
          <span className="absolute right-3 top-3 rounded-full border border-white/80 bg-white/95 p-1.5 text-green-700 shadow-sm" title="Vegetarian">
            <Leaf size={12} />
          </span>
        )}
        {product.isPreOrder && product.available && !isCake && (
          <span className="absolute bottom-3 left-3 rounded-full bg-dark/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
            Made to order
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <Link
          to={`/product/${product.id}`}
          className="text-sm font-bold leading-snug text-dark transition-colors hover:text-[#927300] sm:text-base"
        >
          <h3 className="line-clamp-2 min-h-[2.5em]">{product.name}</h3>
        </Link>
        {!compact && (
          <p className="mt-1 line-clamp-2 min-h-[2.5em] text-xs leading-relaxed text-muted">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex min-w-0 flex-col">
            <span className="text-[10px] font-medium uppercase tracking-wide text-muted">Price</span>
            <span className="text-lg font-extrabold leading-tight text-dark sm:text-xl">
              ₹{product.price}
            </span>
          </div>

          {product.available && (
            <div className="shrink-0">
              {quantity === 0 ? (
                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-dark px-4 text-xs font-bold text-white transition-colors hover:bg-terracotta hover:text-dark"
                  aria-label={`Add ${product.name} to cart`}
                >
                  <Plus size={15} />
                  Add
                </button>
              ) : (
                <div className="flex min-h-10 items-center overflow-hidden rounded-full bg-terracotta text-dark">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    className="flex h-10 w-9 items-center justify-center transition-colors hover:bg-black/5"
                    aria-label={`Decrease ${product.name} quantity`}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-5 text-center text-xs font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    className="flex h-10 w-9 items-center justify-center transition-colors hover:bg-black/5"
                    aria-label={`Increase ${product.name} quantity`}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
