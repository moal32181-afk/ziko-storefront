import React from 'react';
import { formatPrice } from '../lib/supabase.js';
import { resolveProductImages } from '../lib/deviceImageLibrary.js';

const STATUS_CONFIG = {
  available: {
    label: 'متاح الآن',
    badgeClass: 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30',
    dotClass: 'bg-white'
  },
  reserved: {
    label: 'محجوز',
    badgeClass: 'bg-amber-500 text-white shadow-sm shadow-amber-500/30',
    dotClass: 'bg-white'
  },
  sold: {
    label: 'تم البيع',
    badgeClass: 'bg-rose-600 text-white shadow-sm shadow-rose-600/30',
    dotClass: 'bg-white/90'
  }
};

export default function ProductCard({ product, currency, onSelect }) {
  const statusInfo = STATUS_CONFIG[product.status] || STATUS_CONFIG.available;
  const isSold = product.status === 'sold';
  const isUsed = product.condition === 'used';
  const { images, isAuto } = resolveProductImages(product);
  const mainImage = images[0] || null;

  return (
    <article
      onClick={() => onSelect(product)}
      className={`group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer flex flex-col ${
        isSold ? 'opacity-80' : ''
      }`}
    >
      {/* Image Header */}
      <div
        className={`relative aspect-[4/3] overflow-hidden ${
          isAuto
            ? 'bg-gradient-to-b from-slate-50 via-white to-slate-100/90 flex items-center justify-center p-3.5'
            : 'bg-slate-100'
        }`}
      >
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={
              isAuto
                ? 'max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300'
                : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
            }
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
            <svg className="w-14 h-14 stroke-[1.4]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-xs font-semibold mt-1.5 text-slate-400">
              {product.category || 'اكسسوار'}
            </span>
          </div>
        )}

        {/* Status Badge (Top Right) */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${statusInfo.badgeClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
            {statusInfo.label}
          </span>
        </div>

        {/* Condition Badge (Top Left) */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              isUsed
                ? 'bg-slate-900/85 text-amber-300'
                : 'bg-blue-600/90 text-white'
            }`}
          >
            {isUsed ? 'مستعمل' : 'جديد'}
          </span>
        </div>

        {/* Photo count indicator (when multiple real photos uploaded) */}
        {!isAuto && images.length > 1 && (
          <div className="absolute bottom-2.5 left-2.5 bg-black/65 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
            📷 {images.length}
          </div>
        )}

        {/* Branch Badge (Bottom Right) */}
        {product.branch_name && (
          <div className="absolute bottom-2.5 right-2.5 bg-white/95 text-slate-700 border border-slate-200/80 text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs">
            🏪 {product.branch_name}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {(product.brand || product.category) && (
            <div className="text-xs font-bold text-blue-600 mb-1">
              {product.brand || product.category}
            </div>
          )}
          <h3 className="font-extrabold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-blue-700 transition-colors">
            {product.name}
          </h3>

          {/* Key Specs Pills */}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {product.storage && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-bold" dir="ltr">
                {product.storage}
              </span>
            )}
            {product.ram && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                رام <span dir="ltr" className="mr-1">{product.ram}</span>
              </span>
            )}
            {product.color && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                {product.color}
              </span>
            )}
            {isUsed && product.battery_health && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold ${
                  product.battery_health >= 85
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                    : 'bg-amber-50 text-amber-700 border border-amber-200/70'
                }`}
              >
                🔋 {product.battery_health}%
              </span>
            )}
            {product.warranty && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">
                🛡️ ضمان
              </span>
            )}
          </div>
        </div>

        {/* Footer Price + Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="block text-[11px] text-slate-400 font-semibold">السعر</span>
            <span className={`text-lg font-black ${isSold ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
              {formatPrice(product.price, currency)}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              isSold
                ? 'bg-slate-100 text-slate-500'
                : 'bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white'
            }`}
          >
            التفاصيل
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
