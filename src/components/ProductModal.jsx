import React, { useState, useEffect } from 'react';
import { formatPrice, buildWhatsAppOrderUrl } from '../lib/supabase.js';
import { resolveProductImages } from '../lib/deviceImageLibrary.js';

const ATTACHMENT_LABELS = [
  { key: 'has_box', label: '📦 الكرتونة الأصلية' },
  { key: 'has_charger', label: '🔌 الشاحن' },
  { key: 'has_cable', label: '🔗 كابل الشحن' },
  { key: 'has_earphones', label: '🎧 سماعات' },
  { key: 'has_case', label: '📱 جراب' },
  { key: 'has_protector', label: '🛡️ اسكرينة حماية' }
];

export default function ProductModal({ product, storeSettings, onClose }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const resolved = product ? resolveProductImages(product) : { images: [], isAuto: false };
  const images = resolved.images;
  const isAuto = resolved.isAuto;

  useEffect(() => {
    setActiveIdx(0);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (!images.length) return;
      if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) => (prev + 1) % images.length);
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, images.length, onClose]);

  if (!product) return null;

  const specs = product.specs && typeof product.specs === 'object' ? product.specs : {};
  const isUsed = product.condition === 'used';
  const isSold = product.status === 'sold';
  const isReserved = product.status === 'reserved';
  const currency = storeSettings?.currency || 'EGP';
  const waNumber = storeSettings?.whatsapp_number || storeSettings?.phone || '';
  const waUrl = buildWhatsAppOrderUrl(waNumber, product, storeSettings);

  const includedAttachments = ATTACHMENT_LABELS.filter((a) => specs[a.key] === true);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                isSold
                  ? 'bg-rose-100 text-rose-700'
                  : isReserved
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {isSold ? '🔴 تم البيع' : isReserved ? '🟠 محجوز حالياً' : '🟢 متاح للطلب'}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              {isUsed ? 'مستعمل' : 'جديد'}
            </span>
            {product.branch_name && (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                🏪 فرع {product.branch_name}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center text-slate-600 font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Image Slider */}
          <div
            className={`relative aspect-[4/3] sm:aspect-[16/10] flex items-center justify-center overflow-hidden ${
              isAuto
                ? 'bg-gradient-to-b from-slate-50 via-white to-slate-100 p-5'
                : 'bg-slate-100'
            }`}
          >
            {images.length > 0 ? (
              <>
                <img
                  src={images[activeIdx]}
                  alt={`${product.name} - ${activeIdx + 1}`}
                  className={
                    isAuto
                      ? 'max-h-full max-w-full object-contain drop-shadow-lg'
                      : 'w-full h-full object-contain bg-slate-950/5'
                  }
                />
                {isAuto && (
                  <span className="absolute bottom-2.5 right-3 bg-slate-900/60 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                    صورة توضيحية للموديل واللون
                  </span>
                )}
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveIdx((prev) => (prev - 1 + images.length) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center text-slate-800 font-bold"
                      aria-label="الصورة السابقة"
                    >
                      ❯
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIdx((prev) => (prev + 1) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center text-slate-800 font-bold"
                      aria-label="الصورة التالية"
                    >
                      ❮
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/65 text-white text-xs font-bold px-3 py-1 rounded-full" dir="ltr">
                      {activeIdx + 1} / {images.length}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 py-12">
                <svg className="w-16 h-16 stroke-[1.3]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-sm font-semibold mt-2">لا توجد صور مرفقة لهذا المنتج</span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 px-5 py-3 bg-slate-50 border-b border-slate-100 overflow-x-auto no-scrollbar">
              {images.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                    i === activeIdx ? 'border-blue-600 scale-105 shadow-xs' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Product Info & Full Specs */}
          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-bold text-blue-600 mb-1">
                {[product.category, product.brand].filter(Boolean).join(' • ')}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {product.name}
              </h2>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {product.brand && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="block text-[11px] text-slate-400 font-semibold">الماركة</span>
                  <strong className="text-sm text-slate-800">{product.brand}</strong>
                </div>
              )}
              {product.model && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="block text-[11px] text-slate-400 font-semibold">الموديل</span>
                  <strong className="text-sm text-slate-800" dir="ltr">{product.model}</strong>
                </div>
              )}
              {product.storage && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="block text-[11px] text-slate-400 font-semibold">المساحة التخزينية</span>
                  <strong className="text-sm text-slate-800" dir="ltr">{product.storage}</strong>
                </div>
              )}
              {product.ram && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="block text-[11px] text-slate-400 font-semibold">الذاكرة (RAM)</span>
                  <strong className="text-sm text-slate-800" dir="ltr">{product.ram}</strong>
                </div>
              )}
              {product.color && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="block text-[11px] text-slate-400 font-semibold">اللون</span>
                  <strong className="text-sm text-slate-800">{product.color}</strong>
                </div>
              )}
              {isUsed && product.battery_health && (
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                  <span className="block text-[11px] text-emerald-700 font-semibold">صحة البطارية</span>
                  <strong className="text-sm text-emerald-800">🔋 {product.battery_health}%</strong>
                </div>
              )}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="block text-[11px] text-slate-400 font-semibold">الضمان</span>
                <strong className="text-sm text-slate-800">
                  {product.warranty ? '🛡️ متوفر بضمان' : isUsed ? 'ضمان تجربة المحل' : 'ضمان ساري'}
                </strong>
              </div>
              {product.branch_name && (
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                  <span className="block text-[11px] text-blue-600 font-semibold">متوفر في فرع</span>
                  <strong className="text-sm text-blue-900">🏪 {product.branch_name}</strong>
                </div>
              )}
            </div>

            {/* Extra Used Device Details */}
            {isUsed && (specs.screen_original !== undefined || includedAttachments.length > 0 || specs.scratch_notes) && (
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/70 space-y-3">
                <h4 className="text-sm font-extrabold text-amber-900">تفاصيل حالة الجهاز المستعمل</h4>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  {specs.screen_original !== undefined && (
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-slate-700">
                      الشاشة: {specs.screen_original ? '✅ أصلية' : 'مغيرة'}
                    </span>
                  )}
                  {specs.back_original !== undefined && (
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-slate-700">
                      الظهر: {specs.back_original ? '✅ أصلي' : 'مغير'}
                    </span>
                  )}
                </div>

                {includedAttachments.length > 0 && (
                  <div>
                    <span className="block text-xs text-amber-800 font-bold mb-1.5">المرفقات المتوفرة مع الجهاز:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {includedAttachments.map((att) => (
                        <span
                          key={att.key}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 text-xs font-bold"
                        >
                          {att.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {specs.has_scratches && specs.scratch_notes && (
                  <p className="text-xs text-rose-700 font-semibold bg-white/80 p-2.5 rounded-lg border border-rose-200">
                    ملاحظات الحالة: {specs.scratch_notes}
                  </p>
                )}
              </div>
            )}

            {/* General Notes */}
            {specs.notes && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm text-slate-700 leading-relaxed">
                <strong className="block text-xs text-slate-400 mb-1">ملاحظات إضافية:</strong>
                {specs.notes}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Price & WhatsApp CTA */}
        <div className="p-4 sm:px-6 border-t border-slate-200 bg-white flex items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-slate-400 font-semibold">السعر النهائي</span>
            <strong className="text-xl sm:text-2xl font-black text-slate-900">
              {formatPrice(product.price, currency)}
            </strong>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-extrabold text-sm sm:text-base text-white shadow-lg transition-transform active:scale-95 ${
              isSold
                ? 'bg-slate-700 hover:bg-slate-800 shadow-slate-700/20'
                : 'bg-[#25D366] hover:bg-[#1fb858] shadow-emerald-500/25'
            }`}
          >
            <svg className="w-5 h-5 fill-current flex-shrink-0" viewBox="0 0 24 24">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zM12 2C6.486 2 2 6.486 2 12c0 1.826.494 3.537 1.352 5.012L2 22l5.133-1.346A9.946 9.946 0 0012 22c5.514 0 10-4.486 10-10S17.514 2 12 2z" />
            </svg>
            <span>{isSold ? 'استفسر عن بديل عبر واتساب' : 'اطلب / احجز عبر واتساب'}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
