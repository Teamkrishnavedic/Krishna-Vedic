import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { resolveImageUrl } from '@/lib/productImages';
import ProductImage from '@/components/ProductImage';

interface Variant {
  id: string;
  name?: string;
  title?: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  inventoryQty?: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  category?: { name: string; slug: string; id?: string };
  categoryId?: string;
  images: any[];
  variants?: Variant[];
  unitsSold?: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (variantId: string, quantity: number) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const variants = product.variants || [];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id || ''
  );
  const [added, setAdded] = useState(false);
  const queryClient = useQueryClient();

  const handlePrefetch = () => {
    if (product?.slug) {
      queryClient.prefetchQuery({
        queryKey: ['product', product.slug],
        queryFn: async () => {
          const res = await api.get(`/products/${product.slug}`);
          return res.data;
        },
        staleTime: 15 * 1000,
      });
    }
  };

  const currentVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;

  const currentPrice = currentVariant ? currentVariant.price : 0;
  const isPricePending = currentPrice <= 0;
  const compareAtPrice = currentVariant?.compareAtPrice;
  const isOutOfStock =
    isPricePending ||
    (currentVariant
      ? (currentVariant.stock ?? currentVariant.inventoryQty ?? 1) <= 0
      : false);

  const imageUrl = resolveImageUrl(product.images);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (currentVariant && onAddToCart && !isOutOfStock) {
      onAddToCart(currentVariant.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  };

  return (
    <article
      onMouseEnter={handlePrefetch}
      onTouchStart={handlePrefetch}
      className="group bg-[#fafbf5] flex flex-col rounded-2xl overflow-hidden border border-[#e5e2da] hover:border-[#6e3418]/40 hover:shadow-md transition-all duration-300 h-full"
    >
      {/* ─── 1. Product Image: Guaranteed 1:1 Aspect Ratio, Real Assets Only ─── */}
      <div className="relative aspect-square w-full shrink-0 min-h-[190px] sm:min-h-[220px] overflow-hidden bg-[#f4f4ec]">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <ProductImage
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Single subtle tag: Bestseller or Sale only — never overlapping tags */}
        {product.unitsSold && product.unitsSold > 0 ? (
          <span className="absolute top-2.5 left-2.5 bg-[#6e3418] text-[#fafbf5] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs">
            Bestseller
          </span>
        ) : compareAtPrice && compareAtPrice > currentPrice ? (
          <span className="absolute top-2.5 left-2.5 bg-[#3f674f] text-[#fafbf5] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs">
            Save {Math.round(((compareAtPrice - currentPrice) / compareAtPrice) * 100)}%
          </span>
        ) : null}
      </div>

      {/* ─── 2. Product Details ─────────────────────────────────────── */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between gap-2.5">
        <div>
          {/* Category subtitle */}
          <p className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-[#7d7567] truncate">
            {product.category?.name || 'Cold-Pressed Pantry'}
          </p>

          {/* Product Title: 2 lines max, legible, never awkwardly truncated */}
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#2d2a26] group-hover:text-[#6e3418] transition-colors leading-snug line-clamp-2 mt-1 min-h-[2.5rem]">
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
          </h3>
        </div>

        {/* ─── 3. Variant Selector (if more than 1 size) ───────────── */}
        {variants.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {variants.map((v) => {
              const isSelected = v.id === currentVariant?.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedVariantId(v.id);
                  }}
                  className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full border transition-all cursor-pointer whitespace-nowrap font-medium ${
                    isSelected
                      ? 'bg-[#6e3418] text-[#fafbf5] border-[#6e3418] font-semibold'
                      : 'bg-[#f4f4ec] text-[#52443c] border-[#e5e2da] hover:border-[#6e3418]/40'
                  }`}
                >
                  {v.name || v.title}
                </button>
              );
            })}
          </div>
        )}

        {/* ─── 4. Price & Action ───────────────────────────────────── */}
        <div className="pt-2 border-t border-[#e5e2da] flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            {isPricePending ? (
              <span className="font-serif text-xs sm:text-sm font-semibold text-[#854d0e] bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60 inline-block">
                Price on Request
              </span>
            ) : (
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="font-sans text-base sm:text-lg font-bold text-[#2d2a26] tracking-tight">
                  {formatPrice(currentPrice)}
                </span>
                {compareAtPrice && compareAtPrice > currentPrice && (
                  <span className="font-sans text-xs text-[#7d7567] line-through">
                    {formatPrice(compareAtPrice)}
                  </span>
                )}
              </div>
            )}
            {variants.length === 1 && !isPricePending && (
              <span className="text-[10px] text-[#7d7567] font-medium truncate">
                {variants[0].name || variants[0].title}
              </span>
            )}
          </div>

          {/* Quick Add Button or Inquire link */}
          {isPricePending ? (
            <Link
              to={`/products/${product.slug}`}
              className="px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#f4f4ec] hover:bg-[#6e3418] text-[#52443c] hover:text-[#fafbf5] border border-[#e5e2da] transition-all flex items-center gap-1 cursor-pointer shrink-0 shadow-2xs"
            >
              <span>View</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className={`px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer active:scale-95 shrink-0 ${
                isOutOfStock
                  ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                  : added
                  ? 'bg-[#3f674f] text-[#fafbf5]'
                  : 'bg-[#6e3418] hover:bg-[#522510] text-[#fafbf5] shadow-xs'
              }`}
            >
              {isOutOfStock ? (
                <span className="text-[10px]">Sold Out</span>
              ) : added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
