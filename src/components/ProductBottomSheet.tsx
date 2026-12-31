import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import type { Produk } from '../types';
import {
  formatRupiah,
  getTierAktif,
  getTierBerikutnya,
  labelStok,
} from '../utils/harga';
import { GambarAman } from './GambarAman';

interface ProductBottomSheetProps {
  produk: Produk | null;
  onTutup: () => void;
  onTambahKeranjang: (produk: Produk, qty: number) => void;
}

export function ProductBottomSheet({
  produk,
  onTutup,
  onTambahKeranjang,
}: ProductBottomSheetProps) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (produk) {
      setQty(produk.minimalOrder);
    }
  }, [produk]);

  useEffect(() => {
    if (!produk) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onTutup();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [produk, onTutup]);

  if (!produk) return null;

  const infoStok = labelStok(produk.stok);
  const habis = produk.stok === 'habis';
  const tierAktif = getTierAktif(produk, qty);
  const nextTier = getTierBerikutnya(produk, qty);
  const totalHarga = tierAktif.harga * qty;
  const totalEceran = produk.hargaEceran * qty;
  const totalHemat = Math.max(0, totalEceran - totalHarga);
  const maxQty = habis ? 0 : Math.max(produk.minimalOrder, produk.sisaStok);

  const ubahQty = (next: number) => {
    const clamped = Math.max(produk.minimalOrder, Math.min(maxQty || 999, next));
    setQty(clamped);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-detail-produk"
    >
      {/* Latar belakang gelap */}
      <button
        type="button"
        aria-label="Tutup detail produk"
        onClick={onTutup}
        className="animate-fade-in absolute inset-0 bg-stone-950/50 backdrop-blur-[2px]"
      />

      {/* Panel bottom sheet */}
      <div className="animate-sheet-up relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl">
        {/* Pegangan tarik atas (HP) */}
        <div className="flex items-center justify-center pt-2.5 sm:hidden">
          <div className="h-1.5 w-11 rounded-full bg-stone-300" aria-hidden="true" />
        </div>

        {/* Tombol tutup */}
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="absolute right-3.5 top-3.5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow-sm ring-1 ring-stone-200 transition-colors hover:bg-stone-100"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Isi dapat di-scroll */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-3 sm:pt-5">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-stone-50">
            <GambarAman
              src={produk.gambar}
              alt={produk.nama}
              containerClassName="h-full w-full"
              className={`h-full w-full object-cover object-center ${habis ? 'grayscale opacity-75' : ''}`}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-stone-500">
            <span>{produk.merek}</span>
            <span aria-hidden="true">·</span>
            <span>{produk.isiKemasan}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${infoStok.warnaTeks}`}>
              {habis ? 'Stok habis' : `${infoStok.teks} (${produk.sisaStok} ${produk.satuan})`}
            </span>
          </div>

          <h2
            id="judul-detail-produk"
            className="mt-1.5 font-display text-2xl font-bold leading-tight text-stone-900"
          >
            {produk.nama}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-stone-600">{produk.deskripsi}</p>

          {/* Harga aktif besar */}
          <div className="mt-4 rounded-2xl bg-hutan-50 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-hutan-800">
                  Harga satuan ({tierAktif.label})
                </p>
                <p className="tabular-nums mt-0.5 text-2xl font-bold text-hutan-900">
                  {formatRupiah(tierAktif.harga)}
                  <span className="ml-1 text-sm font-normal text-hutan-700">/{produk.satuan}</span>
                </p>
              </div>
              {totalHemat > 0 && (
                <div className="text-right">
                  <p className="text-sm text-senja-700">Hemat otomatis</p>
                  <p className="tabular-nums text-sm font-bold text-senja-700">
                    -{formatRupiah(totalHemat)}
                  </p>
                </div>
              )}
            </div>
            {nextTier && !habis && (
              <p className="mt-2 text-sm text-stone-700">
                Tambah <strong className="tabular-nums">{nextTier.kurang} {produk.satuan}</strong>{' '}
                lagi untuk harga {nextTier.tier.label.toLowerCase()}{' '}
                <strong className="tabular-nums text-senja-700">
                  {formatRupiah(nextTier.tier.harga)}
                </strong>
                /{produk.satuan}.
              </p>
            )}
          </div>

          {/* Tabel harga grosir bertingkat */}
          <div className="mt-4">
            <p className="text-sm font-semibold text-stone-700">
              Pilih cepat harga grosir bertingkat
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 min-[390px]:grid-cols-3">
              {produk.tierHarga.map((tier) => {
                const aktif = tierAktif.minQty === tier.minQty;
                const tidakCukup = !habis && tier.minQty > maxQty;
                return (
                  <button
                    key={tier.minQty}
                    type="button"
                    disabled={habis || tidakCukup}
                    onClick={() => ubahQty(tier.minQty)}
                    className={`flex min-h-[60px] flex-col items-start rounded-xl border p-2.5 text-left transition-colors ${
                      aktif
                        ? 'border-hutan-800 bg-hutan-800 text-white'
                        : 'border-stone-200 bg-white text-stone-800 hover:border-hutan-600'
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    <span
                      className={`text-xs font-medium ${aktif ? 'text-hutan-100' : 'text-stone-500'}`}
                    >
                      ≥ {tier.minQty} {produk.satuan}
                    </span>
                    <span className="tabular-nums mt-0.5 text-sm font-bold">
                      {formatRupiah(tier.harga)}
                    </span>
                    <span
                      className={`text-xs ${aktif ? 'text-senja-100' : 'text-senja-700'}`}
                    >
                      {tier.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pengatur jumlah */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
            <div>
              <p className="text-sm font-semibold text-stone-900">Jumlah ({produk.satuan})</p>
              <p className="text-sm text-stone-500">
                Minimal order {produk.minimalOrder} {produk.satuan}
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-stone-200 p-1">
              <button
                type="button"
                disabled={habis || qty <= produk.minimalOrder}
                onClick={() => ubahQty(qty - 1)}
                aria-label="Kurangi jumlah"
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-stone-100 text-stone-800 transition-colors hover:bg-stone-200 disabled:opacity-40"
              >
                <Minus className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={produk.minimalOrder}
                max={maxQty || produk.minimalOrder}
                value={qty}
                disabled={habis}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) ubahQty(val);
                }}
                aria-label="Jumlah pesanan"
                className="tabular-nums h-11 w-12 bg-transparent text-center text-base font-bold text-stone-900 focus:outline-none"
              />
              <button
                type="button"
                disabled={habis || qty >= maxQty}
                onClick={() => ubahQty(qty + 1)}
                aria-label="Tambah jumlah"
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-hutan-800 text-white transition-colors hover:bg-hutan-700 disabled:opacity-40"
              >
                <Plus className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Tombol aksi bawah tetap menempel */}
        <div className="pb-safe border-t border-stone-200 bg-white px-5 py-3.5">
          <button
            type="button"
            disabled={habis}
            onClick={() => {
              onTambahKeranjang(produk, qty);
              onTutup();
            }}
            className="flex h-12 w-full items-center justify-between rounded-xl bg-hutan-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-hutan-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {habis ? 'Stok sedang habis' : 'Tambah ke Keranjang'}
            </span>
            {!habis && <span className="tabular-nums">{formatRupiah(totalHarga)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
