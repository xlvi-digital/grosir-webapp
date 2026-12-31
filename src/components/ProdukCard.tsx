import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import type { Produk } from '../types';
import { formatRupiah, getHargaTermurah, labelStok } from '../utils/harga';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { GambarAman } from './GambarAman';

interface ProdukCardProps {
  produk: Produk;
  onPilih: (produk: Produk) => void;
  onTambahCepat: (produk: Produk) => void;
}

export function ProdukCard({ produk, onPilih, onTambahCepat }: ProdukCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const infoStok = labelStok(produk.stok);
  const termurah = getHargaTermurah(produk);
  const habis = produk.stok === 'habis';
  const punyaGrosir = termurah < produk.hargaEceran;

  const updateTilt = (clientX: number, clientY: number) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width - 0.5;
    const py = (clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 8,
      ry: px * 9,
      active: true,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={(e) => updateTilt(e.clientX, e.clientY)}
      onMouseLeave={resetTilt}
      onTouchStart={(e) => {
        if (e.touches[0]) updateTilt(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) updateTilt(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={resetTilt}
      style={
        reducedMotion
          ? undefined
          : {
              transform: tilt.active
                ? `perspective(760px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-2px)`
                : 'perspective(760px) rotateX(0deg) rotateY(0deg) translateY(0px)',
              transition: tilt.active
                ? 'transform 90ms ease-out'
                : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] will-change-transform hover:shadow-[0_12px_28px_-12px_rgba(20,69,47,0.16)]"
    >
      <button
        type="button"
        onClick={() => onPilih(produk)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-stone-50 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-hutan-700"
      >
        <GambarAman
          src={produk.gambar}
          alt={produk.nama}
          containerClassName="h-full w-full"
          className={`h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04] ${
            habis ? 'grayscale opacity-70' : ''
          }`}
        />
      </button>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-sm font-medium text-stone-500">
          <span className="truncate">{produk.merek}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 whitespace-nowrap">{produk.satuan}</span>
        </div>

        <button
          type="button"
          onClick={() => onPilih(produk)}
          className="mt-1 text-left focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-stone-900">
            {produk.nama}
          </h3>
        </button>

        <p className="mt-0.5 text-sm text-stone-500">{produk.isiKemasan}</p>

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="tabular-nums text-[15px] font-bold text-stone-900 sm:text-base">
                {formatRupiah(produk.hargaEceran)}
                <span className="ml-0.5 text-sm font-normal text-stone-500">/{produk.satuan}</span>
              </p>
              {punyaGrosir && (
                <p className="tabular-nums text-sm font-semibold text-senja-700">
                  Grosir {formatRupiah(termurah)}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={habis}
              onClick={() => onTambahCepat(produk)}
              aria-label={`Tambah ${produk.nama} ke keranjang`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-hutan-800 text-white transition-colors hover:bg-hutan-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-stone-100 pt-2 text-sm">
            <span className={`font-medium ${infoStok.warnaTeks}`}>
              {infoStok.teks}
            </span>
            <span className="tabular-nums text-stone-500">
              Min. {produk.minimalOrder}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
