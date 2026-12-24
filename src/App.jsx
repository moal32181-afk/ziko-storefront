import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  fetchStorefrontData,
  sortProducts,
  normalizeWhatsAppNumber
} from './lib/supabase.js';
import ProductCard from './components/ProductCard.jsx';
import ProductModal from './components/ProductModal.jsx';

export default function App() {
  const [storeSettings, setStoreSettings] = useState({
    store_name: 'جاري التحميل...',
    whatsapp_number: '',
    phone: '',
    address: '',
    currency: 'EGP'
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('all'); // 'all' | 'available' | 'new' | 'used'
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedBrandOrCat, setSelectedBrandOrCat] = useState('all');
  const [activeProduct, setActiveProduct] = useState(null);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const { settings, products: items } = await fetchStorefrontData();
      if (settings) {
        setStoreSettings(settings);
        if (settings.store_name) {
          document.title = `${settings.store_name} | الكتالوج والأسعار المحدثة`;
        }
      }
      setProducts(items);
    } catch (err) {
      setError(err.message || 'تعذر تحميل المنتجات حالياً');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Live updates if Supabase Realtime is enabled on the project
    if (!supabase) return;
    const channel = supabase
      .channel('public-catalog-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'public_products' }, (payload) => {
        setProducts((prev) => {
          if (payload.eventType === 'DELETE') {
            return prev.filter((p) => p.id !== payload.old?.id);
          }
          const next = payload.new;
          if (!next) return prev;
          // Show ONLY available devices in the public storefront
          if (next.status !== 'available') {
            return prev.filter((p) => p.id !== next.id);
          }
          const exists = prev.some((p) => p.id === next.id);
          const updated = exists ? prev.map((p) => (p.id === next.id ? next : p)) : [next, ...prev];
          return sortProducts(updated);
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'public_store_settings' }, (payload) => {
        if (payload.new) {
          setStoreSettings(payload.new);
          if (payload.new.store_name) {
            document.title = `${payload.new.store_name} | الكتالوج والأسعار المحدثة`;
          }
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  // Dynamic Branches & Brand/Category chips extracted from live inventory
  const branches = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.branch_name) set.add(p.branch_name);
    });
    return Array.from(set);
  }, [products]);

  const brandsAndCategories = useMemo(() => {
    const counts = new Map();
    products.forEach((p) => {
      const tag = (p.brand || p.category || '').trim();
      if (tag) counts.set(tag, (counts.get(tag) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [products]);

  // Filtered Products (instant 0ms memoized client-side filtering)
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (p.status !== 'available') return false;
      if (quickFilter === 'available' && p.status !== 'available') return false;
      if (quickFilter === 'new' && p.condition !== 'new') return false;
      if (quickFilter === 'used' && p.condition !== 'used') return false;

      if (selectedBranch !== 'all' && p.branch_name !== selectedBranch) return false;

      if (selectedBrandOrCat !== 'all') {
        const matchBrand = p.brand === selectedBrandOrCat;
        const matchCat = p.category === selectedBrandOrCat;
        if (!matchBrand && !matchCat) return false;
      }

      if (q) {
        const haystack = [p.name, p.brand, p.model, p.category, p.storage, p.color, p.branch_name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, quickFilter, selectedBranch, selectedBrandOrCat]);

  const stats = useMemo(() => {
    return {
      all: products.length,
      available: products.filter((p) => p.status === 'available').length,
      newCount: products.filter((p) => p.condition === 'new').length,
      usedCount: products.filter((p) => p.condition === 'used').length
    };
  }, [products]);

  const resetFilters = () => {
    setSearchQuery('');
    setQuickFilter('all');
    setSelectedBranch('all');
    setSelectedBrandOrCat('all');
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="bg-white max-w-lg w-full rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
          <div className="text-5xl">🌐</div>
          <h1 className="text-xl font-black text-slate-900">بانتظار ربط مفاتيح Supabase</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            لتشغيل المتجر الإلكتروني، أضف متغيرات البيئة{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">VITE_SUPABASE_URL</code> و{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">VITE_SUPABASE_ANON_KEY</code> في ملف{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">.env</code> أو في إعدادات Vercel.
          </p>
        </div>
      </div>
    );
  }

  const directWa = normalizeWhatsAppNumber(storeSettings.whatsapp_number || storeSettings.phone);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Sticky Store Header */}
      <header className="sticky top-0 z-30 bg-white/95 border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/ziko-logo.png"
              alt={storeSettings.store_name || 'ZIKO STORE'}
              className="h-8 sm:h-9 w-auto object-contain flex-shrink-0"
            />
            <div className="min-w-0 border-r border-slate-200 pr-3">
              {storeSettings.address ? (
                <p className="text-xs text-slate-500 truncate">📍 {storeSettings.address}</p>
              ) : (
                <p className="text-xs text-emerald-600 font-bold">● الأسعار والمخزون محدثة لحظياً</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {directWa && (
              <a
                href={`https://wa.me/${directWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white text-xs sm:text-sm font-extrabold shadow-xs transition-colors"
              >
                <span>واتساب المحل</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Search & Filters Section */}
      <section className="bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
          {/* Search + Branch Selector Row */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                🔍
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم الموبايل، الماركة، المساحة، أو اللون..."
                className="w-full pr-10 pl-4 py-3 rounded-2xl bg-slate-100/90 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm font-semibold placeholder:text-slate-400 transition-all"
              />
            </div>

            {branches.length > 1 && (
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="px-4 py-3 rounded-2xl bg-slate-100/90 border border-transparent focus:bg-white focus:border-blue-500 outline-none text-sm font-bold text-slate-700 sm:w-48"
              >
                <option value="all">🏪 كل الفروع ({branches.length})</option>
                {branches.map((b) => (
                  <option key={b} value={b}>
                    🏪 فرع {b}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Quick Condition / Availability Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: 'all', label: 'الكل', count: stats.all },
              { id: 'available', label: '🟢 متاح فقط', count: stats.available },
              { id: 'new', label: '✨ جديد', count: stats.newCount },
              { id: 'used', label: '📱 مستعمل', count: stats.usedCount }
            ].map((tab) => {
              const active = quickFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setQuickFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Brand / Category Horizontal Chips */}
          {brandsAndCategories.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
              <button
                type="button"
                onClick={() => setSelectedBrandOrCat('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                  selectedBrandOrCat === 'all'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                }`}
              >
                كل الفئات والماركات
              </button>
              {brandsAndCategories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSelectedBrandOrCat(item === selectedBrandOrCat ? 'all' : item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                    selectedBrandOrCat === item
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Catalog Grid */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="flex gap-2">
                    <div className="h-5 bg-slate-100 rounded w-14" />
                    <div className="h-5 bg-slate-100 rounded w-14" />
                  </div>
                  <div className="h-7 bg-slate-200 rounded w-1/2 mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center max-w-md mx-auto my-8 space-y-3">
            <div className="text-4xl">⚠️</div>
            <h3 className="font-extrabold text-slate-900">حدث خطأ أثناء تحميل المنتجات</h3>
            <p className="text-xs text-slate-500">{error}</p>
            <button
              onClick={loadData}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center max-w-md mx-auto my-8 space-y-3">
            <div className="text-5xl">🔎</div>
            <h3 className="text-lg font-extrabold text-slate-900">لا توجد أجهزة مطابقة للبحث</h3>
            <p className="text-sm text-slate-500">
              جرب البحث بكلمة أخرى أو إعادة ضبط الفلاتر لعرض جميع المنتجات المتاحة.
            </p>
            {(searchQuery || quickFilter !== 'all' || selectedBranch !== 'all' || selectedBrandOrCat !== 'all') && (
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800"
              >
                عرض كل المنتجات
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={storeSettings.currency}
                onSelect={setActiveProduct}
              />
            ))}
          </div>
        )}
      </main>

      {/* Minimalist Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-5 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-bold text-slate-700">
            {storeSettings.store_name && storeSettings.store_name !== 'جاري التحميل...'
              ? storeSettings.store_name
              : 'المتجر الإلكتروني'}
          </span>
          {storeSettings.phone && (
            <span>
              📞 للتواصل المباشر: <strong dir="ltr">{storeSettings.phone}</strong>
            </span>
          )}
          <span>الأسعار وحالة التوفر متزامنة تلقائياً مع نظام الفرع</span>
        </div>
      </footer>

      {/* Product Details & Image Slider Modal */}
      {activeProduct && (
        <ProductModal
          product={activeProduct}
          storeSettings={storeSettings}
          onClose={() => setActiveProduct(null)}
        />
      )}
    </div>
  );
}
