import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false }
    })
  : null;

const CURRENCY_SYMBOLS = {
  EGP: 'ج.م',
  USD: '$',
  SAR: 'ر.س',
  EUR: '€'
};

const numFormatter = new Intl.NumberFormat('ar-EG', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

export function formatPrice(amount, currency = 'EGP') {
  const num = Number(amount) || 0;
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  return `${numFormatter.format(num)} ${symbol}`;
}

export function normalizeWhatsAppNumber(rawPhone) {
  if (!rawPhone) return '';
  let digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('01')) {
    // Egyptian local mobile format 01xxxxxxxxx -> 201xxxxxxxxx
    digits = '2' + digits;
  }
  return digits;
}

export function buildWhatsAppOrderUrl(rawPhone, product, storeSettings) {
  const phone = normalizeWhatsAppNumber(rawPhone);
  const storeName = storeSettings?.store_name || 'المتجر';
  const currency = storeSettings?.currency || 'EGP';
  const conditionText = product.condition === 'used' ? 'مستعمل' : 'جديد';
  const statusNote =
    product.status === 'sold'
      ? 'رأيت هذا الجهاز (مباع) وأود الاستفسار عن توفر جهاز مشابه:'
      : product.status === 'reserved'
      ? 'أرغب في الاستفسار عن هذا الجهاز في حال إلغاء حجزه أو توفر بديل:'
      : 'أرغب في طلب / حجز هذا المنتج من المتجر الإلكتروني:';

  const lines = [
    `مرحباً ${storeName} 👋`,
    statusNote,
    `• المنتج: ${product.name}`,
    `• الحالة: ${conditionText}`
  ];

  const specParts = [];
  if (product.storage) specParts.push(`المساحة: ${product.storage}`);
  if (product.ram) specParts.push(`الرام: ${product.ram}`);
  if (product.color) specParts.push(`اللون: ${product.color}`);
  if (specParts.length > 0) lines.push(`• المواصفات: ${specParts.join(' | ')}`);

  if (product.condition === 'used' && product.battery_health) {
    lines.push(`• نسبة البطارية: ${product.battery_health}%`);
  }
  if (product.branch_name) {
    lines.push(`• الفرع: ${product.branch_name}`);
  }
  lines.push(`• السعر المعروض: ${formatPrice(product.price, currency)}`);

  const text = encodeURIComponent(lines.join('\n'));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

const STATUS_PRIORITY = { available: 0, reserved: 1, sold: 2 };

export function sortProducts(list) {
  return [...list].sort((a, b) => {
    const pa = STATUS_PRIORITY[a.status] ?? 9;
    const pb = STATUS_PRIORITY[b.status] ?? 9;
    if (pa !== pb) return pa - pb;
    return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
  });
}

export async function fetchStorefrontData() {
  if (!supabase) {
    return { settings: null, products: [], error: 'UNCONFIGURED' };
  }

  const [settingsRes, productsRes] = await Promise.all([
    supabase.from('public_store_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('public_products')
      .select('*')
      .eq('status', 'available')
      .order('updated_at', { ascending: false })
  ]);

  if (productsRes.error) {
    throw new Error(productsRes.error.message);
  }

  return {
    settings: settingsRes.data || {
      store_name: 'ZIKO STORE',
      whatsapp_number: '',
      phone: '',
      address: '',
      currency: 'EGP'
    },
    products: sortProducts(productsRes.data || []),
    error: null
  };
}
