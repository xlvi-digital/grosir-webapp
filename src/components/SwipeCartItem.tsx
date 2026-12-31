import { useRef, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { HargaTier, Produk } from '../types';
import { formatRupiah } from '../utils/harga';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { GambarAman } from './GambarAman';

interface SwipeCartItemProps {
  produk: Produk;
  qty: number;
  tier: HargaTier;
  barisTotal: number;
  hematBaris: number;
  nextTier: { tier: HargaTier; kurang: number } | null;
  onUbahQty: (produkId: string, qtyBaru: number) => void;
  onHapus: (produkId: string) => void;
}

export function SwipeCartItem({
  produk,
  qty,
  tier,
  barisTotal,
  hematBaris,
  nextTier,
  onUbahQty,
  onHapus,
}: SwipeCartItemProps) {
  const reducedMotion = useReducedMotion();
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const lockHorizontalRef = useRef<boolean | null>(null);

  const handleStart = (x: number, y: number) => {
    startXRef.current = x;
    startYRef.current = y;
    lockHorizontalRef.current = null;
    setDragging(true);
  };

  const handleMove = (x: number, y: number) => {
    if (startXRef.current === null || startYRef.current === null) return;
    const dx = x - startXRef.current;
    const dy = y - startYRef.current;

    if (lockHorizontalRef.current === null) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        lockHorizontalRef.current = Math.abs(dx) > Math.abs(dy);
      }
      return;
    }

    if (!lockHorizontalRef.current) return;
    const clamped = Math.max(-130, Math.min(0, dx));
    setOffsetX(clamped);
  };

  const handleEnd = () => {
    setDragging(false);
    if (offsetX <= -96) {
      setOffsetX(0);
      onHapus(produk.id);
    } else if (offsetX <= -48) {
      setOffsetX(-86);
    } else {
      setOffsetX(0);
    }
    startXRef.current = null;
    startYRef.current = null;
    lockHorizontalRef.current = null;
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-senja-600">
      {/* Area merah/oranye di belakang untuk swipe to dismiss */}
      <div className="absolute inset-y-0 right-0 flex w-28 items-center justify-end pr-3 text-white">
        <button
          type="button"
          onClick={() => onHapus(produk.id)}
          className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 text-sm font-semibold"
        >
          <Trash2 className="h-5 w-5" aria-hidden="true" />
          <span>Hapus</span>
        </button>
      </div>

      {/* Konten utama kartu yang bisa digeser */}
      <div
        onTouchStart={(e) => {
          if (e.touches[0]) handleStart(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchMove={(e) => {
          if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchEnd={handleEnd}
        onTouchCancel={handleEnd}
        style={{
          transform: `translate3d(${offsetX}px, 0, 0)`,
          transition:
            dragging || reducedMotion ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative bg-white p-3.5 sm:p-4"
      >
        <div className="flex gap-3">
          <div className="h-18 w-18 shrink-0 overflow-hidden rounded-xl bg-stone-50 sm:h-20 sm:w-20">
            <GambarAman
              src={produk.gambar}
              alt={produk.nama}
              containerClassName="h-full w-full"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate font-sans text-[15px] font-semibold text-stone-900">
                  {produk.nama}
                </h3>
                <p className="text-sm text-stone-500">
                  {formatRupiah(tier.harga)}/{produk.satuan} · {tier.label}
                </p>
              </div>
              {/* Tombol Hapus cadangan yang selalu mudah ditekan */}
              <button
                type="button"
                onClick={() => onHapus(produk.id)}
                aria-label={`Hapus ${produk.nama}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-senja-50 hover:text-senja-700"
              >
                <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>

            {hematBaris > 0 && (
              <p className="mt-1 text-sm font-medium text-senja-700">
                Hemat grosir -{formatRupiah(hematBaris)}
              </p>
            )}
            {nextTier && (
              <p className="mt-0.5 text-sm text-stone-500">
                Tambah {nextTier.kurang} {produk.satuan} lagi untuk harga{' '}
                {formatRupiah(nextTier.tier.harga)}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-stone-200 p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (qty <= produk.minimalOrder) {
                      onHapus(produk.id);
                    } else {
                      onUbahQty(produk.id, qty - 1);
                    }
                  }}
                  aria-label={`Kurangi jumlah ${produk.nama}`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg bg-stone-100 text-stone-800 hover:bg-stone-200"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="tabular-nums min-w-8 text-center text-sm font-bold text-stone-900">
                  {qty}
                </span>
                <button
                  type="button"
                  disabled={qty >= produk.sisaStok}
                  onClick={() => onUbahQty(produk.id, qty + 1)}
                  aria-label={`Tambah jumlah ${produk.nama}`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg bg-hutan-800 text-white hover:bg-hutan-700 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="tabular-nums text-base font-bold text-stone-900">
                {formatRupiah(barisTotal)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
