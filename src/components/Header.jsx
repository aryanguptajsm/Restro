import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, ShoppingCart, MapPin, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../context/CartContext';
import config from '../data/config';
import DeliveryLocationPicker from './DeliveryLocationPicker';
import BrandLogo from './BrandLogo';

export default function Header({ onSearch, deliveryLocation, onDeliveryLocationChange }) {
  const { itemCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationOpen, setLocationOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isHome = location.pathname === '/';
  const selectedArea = deliveryLocation.area || (
    deliveryLocation.coordinates ? 'Location selected' : 'Select your village'
  );

  useEffect(() => {
    if (!isHome) setSearchQuery(searchParams.get('search') || '');
  }, [isHome, searchParams]);

  const handleSearch = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    onSearch?.(value);
    if (location.pathname === '/menu') {
      setSearchParams((currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        if (value.trim()) nextParams.set('search', value);
        else nextParams.delete('search');
        return nextParams;
      }, { replace: true });
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    onSearch?.(searchQuery);
    if (searchQuery.trim()) {
      if (location.pathname === '/menu') {
        setSearchParams((currentParams) => {
          const nextParams = new URLSearchParams(currentParams);
          nextParams.set('search', searchQuery.trim());
          return nextParams;
        });
      } else {
        navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
      }
    }
  };

  const areaPicker = (
    <div className="relative">
      <button
        onClick={() => setLocationOpen(!locationOpen)}
        className={`flex max-w-full items-center rounded-full transition-colors ${
          isHome
            ? 'max-w-[145px] gap-1.5 text-white hover:bg-white/10 sm:max-w-none sm:gap-2'
            : 'w-full min-w-0 justify-start gap-2 text-muted hover:bg-cream sm:w-auto'
        } ${isHome ? 'px-0 py-1' : 'h-10 px-1.5 py-1 sm:px-2'}`}
        aria-label="Select delivery location"
        aria-expanded={locationOpen}
      >
        <span className={`flex shrink-0 items-center justify-center rounded-full ${isHome ? 'h-8 w-8 bg-white/10 sm:h-10 sm:w-10' : 'h-10 w-10 bg-cream'}`}>
          <MapPin size={isHome ? 16 : 17} className="text-terracotta" />
        </span>
        <span className="min-w-0 flex-1 text-left leading-tight">
          <span className={`block truncate ${isHome ? 'text-[9px] text-white/55 sm:text-[10px]' : 'text-[10px] text-muted'}`}>Delivery location</span>
          <span className={`flex min-w-0 items-center gap-1 font-semibold ${isHome ? 'text-[11px] text-white sm:text-xs' : 'text-xs text-dark'}`}>
            <span className="min-w-0 truncate">{selectedArea}</span>
            <ChevronDown size={12} className="shrink-0" />
          </span>
        </span>
      </button>
      {locationOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setLocationOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-black/5 bg-white p-4 text-dark shadow-xl animate-fade-in max-[639px]:-right-16">
            <DeliveryLocationPicker
              id="header-delivery-area"
              value={deliveryLocation.area}
              coordinates={deliveryLocation.coordinates}
              areas={config.delivery.areas}
              onChange={(area) => onDeliveryLocationChange({ area })}
              onCoordinatesChange={(coordinates) => onDeliveryLocationChange({ coordinates })}
            />
          </div>
        </>
      )}
    </div>
  );

  const cartAction = (
    <Link
      to="/cart"
      className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors ${isHome ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-white text-dark shadow-sm hover:bg-cream'}`}
      aria-label={`Shopping cart, ${itemCount} items`}
    >
      <ShoppingCart size={18} />
      {itemCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-dark">
          {itemCount}
        </span>
      )}
    </Link>
  );

  if (isHome) {
    return (
      <header className="relative z-40 overflow-visible rounded-b-[28px] bg-[#11120f] text-white shadow-sm sm:rounded-b-[32px]">
        <div className="mx-auto max-w-7xl px-5 pb-6 pt-3 sm:px-8 sm:pb-8 sm:pt-5 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo light compact />
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <div className="min-w-0">{areaPicker}</div>
              {cartAction}
            </div>
          </div>

          <div className="mt-5 sm:mt-8">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-white/55">Local bakery, at your door</p>
            <h1 className="max-w-xl text-[25px] font-semibold leading-[1.15] tracking-[-0.035em] sm:text-3xl lg:text-4xl">
              What cake are you craving today?
            </h1>
            <p className="mt-2 text-xs text-white/55 sm:text-sm">{config.tagline}</p>
          </div>

          <form onSubmit={handleSearchSubmit} className="mt-5 flex items-center gap-2 rounded-2xl border border-white/10 bg-white p-1.5 pl-4 shadow-[0_12px_35px_rgba(0,0,0,0.2)] transition focus-within:border-terracotta/70 focus-within:ring-4 focus-within:ring-terracotta/15 sm:max-w-xl">
            <Search size={18} className="shrink-0 text-dark/50" />
            <input
              type="search"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search birthday, chocolate, rose cakes..."
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-dark outline-none placeholder:text-muted/70"
              aria-label="Search menu"
            />
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-cream px-3 text-xs font-semibold text-dark transition-colors hover:bg-peach"
              aria-label="Browse filters and menu"
            >
              <SlidersHorizontal size={14} />
              <span className="hidden sm:inline">Filters</span>
            </button>
            <button type="submit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta text-dark transition hover:brightness-105" aria-label="Search">
              <Search size={17} />
            </button>
          </form>
        </div>
      </header>
    );
  }

  return (
    <header className={`sticky top-0 z-40 border-b border-black/5 bg-[#f6f4ef]/95 backdrop-blur-md ${location.pathname === '/cart' ? 'hidden md:block' : ''}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-3 sm:h-16">
          <BrandLogo compact />
          <div className="ml-auto min-w-0 flex-1 sm:ml-0 sm:max-w-[260px]">{areaPicker}</div>
          <form onSubmit={handleSearchSubmit} className="hidden max-w-md flex-1 items-center md:flex">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={handleSearch}
                placeholder="Search cakes..."
                aria-label="Search menu"
                className="w-full rounded-full border border-black/5 bg-white py-2.5 pl-9 pr-4 text-sm text-dark outline-none transition focus:border-terracotta/60 focus:ring-4 focus:ring-terracotta/15"
              />
            </div>
          </form>
          <div className="flex items-center gap-2">
            {cartAction}
          </div>
        </div>
      </div>
    </header>
  );
}
