import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardList,
  Home,
  MessageCircle,
  Phone,
  ShoppingCart,
  Store,
  Undo2,
} from 'lucide-react';
import { DAFTAR_PRODUK, PESANAN_CONTOH } from './dataContoh';
import { PENGATURAN_TOKO } from './pengaturan';
import type { HalamanId, ItemKeranjang, Pesanan, Produk } from './types';
import { buatLinkWhatsApp } from './utils/harga';
import { ProductBottomSheet } from './components/ProductBottomSheet';
import { BerandaPage } from './pages/BerandaPage';
import { ProdukPage } from './pages/ProdukPage';
import { KeranjangPage } from './pages/KeranjangPage';
import { PesananPage } from './pages/PesananPage';
import { KontakPage } from './pages/KontakPage';

const STORAGE_KERANJANG = 'toko_grosir_contoh_keranjang_v1';
const STORAGE_PESANAN = 'toko_grosir_contoh_pesanan_v1';

interface ToastState {
  pesan: string;
  undo?: () => void;
}

function muatKeranjangAwal(): ItemKeranjang[] {
  try {
    const raw = localStorage.getItem(STORAGE_KERANJANG);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function muatPesananAwal(): Pesanan[] {
  try {
    const raw = localStorage.getItem(STORAGE_PESANAN);
    if (!raw) return PESANAN_CONTOH;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return PESANAN_CONTOH;
  } catch {
    return PESANAN_CONTOH;
  }
}

const MENU_NAV: { id: HalamanId; label: string; icon: typeof Home }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'produk', label: 'Produk', icon: Store },
  { id: 'keranjang', label: 'Keranjang', icon: ShoppingCart },
  { id: 'pesanan', label: 'Pesanan', icon: ClipboardList },
  { id: 'kontak', label: 'Kontak', icon: Phone },
];

export default function App() {
  const [halaman, setHalaman] = useState<HalamanId>('beranda');
  const [kategoriFilter, setKategoriFilter] = useState<string>('semua');
  const [produkDetail, setProdukDetail] = useState<Produk | null>(null);
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>(muatKeranjangAwal);
  const [pesananList, setPesananList] = useState<Pesanan[]>(muatPesananAwal);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KERANJANG, JSON.stringify(keranjang));
    } catch {
      // Abaikan jika penyimpanan browser dibatasi
    }
  }, [keranjang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PESANAN, JSON.stringify(pesananList));
    } catch {
      // Abaikan jika penyimpanan browser dibatasi
    }
  }, [pesananList]);

  const tampilkanToast = useCallback((pesan: string, undo?: () => void) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ pesan, undo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, undo ? 4600 : 2400);
  }, []);

  const jumlahItemKeranjang = useMemo(
    () => keranjang.reduce((acc, item) => acc + item.qty, 0),
    [keranjang]
  );

  const pindahHalaman = useCallback((tujuan: HalamanId, kategoriId?: string) => {
    if (kategoriId) setKategoriFilter(kategoriId);
    setHalaman(tujuan);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const tambahKeKeranjang = useCallback(
    (produk: Produk, qtyTambahan: number) => {
      if (produk.stok === 'habis') {
        tampilkanToast(`${produk.nama} sedang habis`);
        return;
      }
      setKeranjang((prev) => {
        const ada = prev.find((i) => i.produkId === produk.id);
        if (ada) {
          const nextQty = Math.min(produk.sisaStok, ada.qty + qtyTambahan);
          return prev.map((i) =>
            i.produkId === produk.id ? { ...i, qty: nextQty } : i
          );
        }
        return [
          ...prev,
          {
            produkId: produk.id,
            qty: Math.min(produk.sisaStok, Math.max(produk.minimalOrder, qtyTambahan)),
          },
        ];
      });
      tampilkanToast(`${produk.nama} masuk keranjang`);
    },
    [tampilkanToast]
  );

  const tambahCepat = useCallback(
    (produk: Produk) => {
      tambahKeKeranjang(produk, produk.minimalOrder);
    },
    [tambahKeKeranjang]
  );

  const ubahQtyKeranjang = useCallback((produkId: string, qtyBaru: number) => {
    const produk = DAFTAR_PRODUK.find((p) => p.id === produkId);
    if (!produk) return;
    setKeranjang((prev) =>
      prev.map((i) =>
        i.produkId === produkId
          ? { ...i, qty: Math.max(produk.minimalOrder, Math.min(produk.sisaStok, qtyBaru)) }
          : i
      )
    );
  }, []);

  const hapusItemKeranjang = useCallback(
    (produkId: string) => {
      const sebelum = keranjang;
      const target = DAFTAR_PRODUK.find((p) => p.id === produkId);
      setKeranjang((prev) => prev.filter((i) => i.produkId !== produkId));
      tampilkanToast(`${target?.nama || 'Item'} dihapus dari keranjang`, () => {
        setKeranjang(sebelum);
      });
    },
    [keranjang, tampilkanToast]
  );

  const simpanPesananBaru = useCallback(
    (pesanan: Pesanan) => {
      setPesananList((prev) => [pesanan, ...prev]);
      setKeranjang([]);
      pindahHalaman('pesanan');
      tampilkanToast(`Pesanan ${pesanan.id} disiapkan untuk WhatsApp`);
    },
    [pindahHalaman, tampilkanToast]
  );

  const pesanLagi = useCallback(
    (pesanan: Pesanan) => {
      setKeranjang((prev) => {
        const next = [...prev];
        pesanan.items.forEach((ri) => {
          const produk = DAFTAR_PRODUK.find((p) => p.id === ri.produkId);
          if (!produk || produk.stok === 'habis') return;
          const idx = next.findIndex((x) => x.produkId === produk.id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              qty: Math.min(produk.sisaStok, next[idx].qty + ri.qty),
            };
          } else {
            next.push({
              produkId: produk.id,
              qty: Math.min(produk.sisaStok, Math.max(produk.minimalOrder, ri.qty)),
            });
          }
        });
        return next;
      });
      pindahHalaman('keranjang');
      tampilkanToast('Barang dimasukkan kembali ke keranjang');
    },
    [pindahHalaman, tampilkanToast]
  );

  const waCepatUrl = buatLinkWhatsApp(PENGATURAN_TOKO.sapaanWhatsAppCepat);

  return (
    <div className="flex min-h-screen flex-col bg-white text-stone-900">
      {/* STICKY HEADER (khusus tablet & laptop; di HP diganti bottom navigation) */}
      <header className="sticky top-0 z-30 hidden border-b border-stone-200/80 bg-white/95 backdrop-blur-md md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 lg:gap-8 lg:px-8">
          {/* Zona 1: Nama toko satu baris */}
          <button
            type="button"
            onClick={() => pindahHalaman('beranda')}
            className="min-h-[44px] shrink-0 whitespace-nowrap font-display text-lg font-bold tracking-tight text-hutan-800 focus-visible:outline-none focus-visible:underline lg:text-xl"
          >
            {PENGATURAN_TOKO.namaToko}
          </button>

          {/* Zona 2: Navigasi tablet & laptop */}
          <nav
            className="flex items-center gap-3 lg:gap-6"
            aria-label="Navigasi utama"
          >
            {MENU_NAV.map((item) => {
              const aktif = halaman === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => pindahHalaman(item.id)}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-1 text-sm font-medium transition-colors ${
                    aktif
                      ? 'border-hutan-800 text-hutan-900'
                      : 'border-transparent text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: 1 tombol aksi utama */}
          <button
            type="button"
            onClick={() => pindahHalaman('keranjang')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-hutan-800 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-hutan-700 lg:px-4"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Keranjang</span>
            {jumlahItemKeranjang > 0 && (
              <span className="tabular-nums rounded-md bg-senja-500 px-1.5 py-0.5 text-xs font-bold leading-none text-white">
                {jumlahItemKeranjang}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* KONTEN UTAMA (ruang bawah cukup agar tidak tertutup bottom nav & tombol WA di HP) */}
      <main className="flex-1 pb-40 md:pb-12">
        {halaman === 'beranda' && (
          <BerandaPage
            onPindahHalaman={pindahHalaman}
            onPilihProduk={setProdukDetail}
            onTambahCepat={tambahCepat}
          />
        )}
        {halaman === 'produk' && (
          <ProdukPage
            kategoriAwal={kategoriFilter}
            onGantiKategori={setKategoriFilter}
            onPilihProduk={setProdukDetail}
            onTambahCepat={tambahCepat}
          />
        )}
        {halaman === 'keranjang' && (
          <KeranjangPage
            keranjang={keranjang}
            onUbahQty={ubahQtyKeranjang}
            onHapusItem={hapusItemKeranjang}
            onBuatPesanan={simpanPesananBaru}
            onPindahHalaman={pindahHalaman}
            onToast={(pesan) => tampilkanToast(pesan)}
          />
        )}
        {halaman === 'pesanan' && (
          <PesananPage
            daftarPesanan={pesananList}
            onPesanLagi={pesanLagi}
            onToast={(pesan) => tampilkanToast(pesan)}
          />
        )}
        {halaman === 'kontak' && <KontakPage />}
      </main>

      {/* FOOTER BERSIH */}
      <footer className="hidden border-t border-stone-200 bg-stone-50/70 py-10 md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6 px-5 lg:px-8">
          <div className="max-w-md">
            <p className="font-display text-lg font-bold text-hutan-800">
              {PENGATURAN_TOKO.namaToko}
            </p>
            <p className="mt-1 text-sm text-stone-600">{PENGATURAN_TOKO.alamat}</p>
            <p className="mt-1 text-sm text-stone-500">{PENGATURAN_TOKO.jamBuka}</p>
          </div>
          <div className="text-right text-sm leading-relaxed text-stone-500">
            <p>{PENGATURAN_TOKO.catatanContoh}</p>
            <p className="mt-1">© {new Date().getFullYear()} {PENGATURAN_TOKO.namaToko}</p>
          </div>
        </div>
      </footer>

      {/* BOTTOM NAVIGATION (pengganti menu atas di HP) */}
      <nav
        aria-label="Navigasi bawah"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-stone-200/90 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          {MENU_NAV.map((item) => {
            const Icon = item.icon;
            const aktif = halaman === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => pindahHalaman(item.id)}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  aktif ? 'text-hutan-800' : 'text-stone-500'
                }`}
              >
                <span className="relative">
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={aktif ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                  {item.id === 'keranjang' && jumlahItemKeranjang > 0 && (
                    <span className="tabular-nums absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-senja-600 px-1 text-[10px] font-bold text-white">
                      {jumlahItemKeranjang > 99 ? '99' : jumlahItemKeranjang}
                    </span>
                  )}
                </span>
                <span className={`truncate text-[11px] leading-tight tracking-tight ${aktif ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* FLOATING ACTION BUTTON WHATSAPP (selalu di atas bottom navigation) */}
      <a
        href={waCepatUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Toko Grosir Contoh"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-hutan-800 text-white shadow-lg shadow-hutan-950/25 transition-transform hover:scale-105 hover:bg-hutan-700 active:scale-95 md:bottom-6 md:right-6"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>

      {/* TOAST NOTIFIKASI + TOMBOL BATAL (UNDO) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] left-4 right-20 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-stone-900 px-4 py-2.5 text-sm text-white shadow-xl md:bottom-6 md:left-1/2 md:right-auto md:w-[calc(100%-2rem)] md:-translate-x-1/2"
        >
          <span className="min-w-0 truncate">{toast.pesan}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
                if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-senja-500 px-3.5 text-sm font-bold text-white hover:bg-senja-600"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              Batal
            </button>
          )}
        </div>
      )}

      {/* BOTTOM SHEET DETAIL PRODUK */}
      <ProductBottomSheet
        produk={produkDetail}
        onTutup={() => setProdukDetail(null)}
        onTambahKeranjang={tambahKeKeranjang}
      />
    </div>
  );
}
