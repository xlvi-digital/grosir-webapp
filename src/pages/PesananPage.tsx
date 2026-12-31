import { useRef, useState } from 'react';
import { ArrowDown, MessageCircle, RefreshCw, RotateCcw } from 'lucide-react';
import type { Pesanan } from '../types';
import {
  buatLinkWhatsApp,
  formatRupiah,
  susunPesanPesananWA,
} from '../utils/harga';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SkeletonPesananList } from '../components/Skeletons';

interface PesananPageProps {
  daftarPesanan: Pesanan[];
  onPesanLagi: (pesanan: Pesanan) => void;
  onToast: (pesan: string) => void;
}

export function PesananPage({ daftarPesanan, onPesanLagi, onToast }: PesananPageProps) {
  const reducedMotion = useReducedMotion();
  const [memuat, setMemuat] = useState(false);
  const [tarikPx, setTarikPx] = useState(0);
  const startYRef = useRef<number | null>(null);

  const jalankanMuatUlang = () => {
    if (memuat) return;
    setMemuat(true);
    setTarikPx(0);
    window.setTimeout(() => {
      setMemuat(false);
      onToast('Daftar pesanan sudah diperbarui');
    }, 550);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 2 && e.touches[0]) {
      startYRef.current = e.touches[0].clientY;
    } else {
      startYRef.current = null;
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null || !e.touches[0] || memuat) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0 && window.scrollY <= 2) {
      setTarikPx(Math.min(72, dy * 0.55));
    }
  };

  const onTouchEnd = () => {
    if (tarikPx >= 52) {
      jalankanMuatUlang();
    } else {
      setTarikPx(0);
    }
    startYRef.current = null;
  };

  const warnaStatus = (status: Pesanan['status']) => {
    switch (status) {
      case 'Menunggu konfirmasi':
        return 'text-senja-700';
      case 'Sedang disiapkan':
      case 'Dalam pengiriman':
      case 'Siap diambil':
        return 'text-hutan-700';
      case 'Selesai':
        return 'text-stone-600';
    }
  };

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      {/* Indikator pull to refresh */}
      <div
        style={{
          height: tarikPx > 0 ? `${tarikPx}px` : '0px',
          transition:
            tarikPx === 0 && !reducedMotion ? 'height 220ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
        }}
        className="flex items-center justify-center overflow-hidden text-sm font-medium text-hutan-800"
      >
        <span className="flex items-center gap-1.5">
          <ArrowDown
            className={`h-4 w-4 transition-transform ${tarikPx >= 52 ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
          {tarikPx >= 52 ? 'Lepas untuk memuat ulang' : 'Tarik ke bawah untuk muat ulang'}
        </span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Riwayat Pesanan
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Tarik layar ke bawah (pull to refresh) atau tekan tombol muat ulang.
          </p>
        </div>

        <button
          type="button"
          onClick={jalankanMuatUlang}
          disabled={memuat}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-700 transition-colors hover:border-hutan-700 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${memuat ? 'animate-spin' : ''}`} aria-hidden="true" />
          Muat ulang
        </button>
      </div>

      <div className="mt-6 space-y-4">
        {memuat ? (
          <SkeletonPesananList jumlah={2} />
        ) : (
          daftarPesanan.map((pesanan) => {
            const linkWA = buatLinkWhatsApp(
              `Halo, saya ingin menanyakan status pesanan *${pesanan.id}*.\n\n${susunPesanPesananWA(pesanan)}`
            );
            return (
              <article
                key={pesanan.id}
                className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
                    <span className="tabular-nums font-bold text-stone-900">{pesanan.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pesanan.tanggal}</span>
                    {pesanan.contoh && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-stone-500">Contoh pesanan</span>
                      </>
                    )}
                  </div>
                  <span className={`text-sm font-bold ${warnaStatus(pesanan.status)}`}>
                    {pesanan.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-stone-700">
                  <strong className="font-semibold text-stone-900">
                    {pesanan.namaPemesan || 'Pelanggan'}
                  </strong>{' '}
                  · {pesanan.metode === 'antar' ? `Diantar ke ${pesanan.alamat}` : 'Ambil di toko'}
                </p>

                <ul className="mt-3 space-y-1.5 border-y border-stone-100 py-3 text-sm text-stone-700">
                  {pesanan.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-3">
                      <span className="min-w-0 truncate">
                        {item.nama}{' '}
                        <span className="text-stone-500">
                          ({item.qty} {item.satuan})
                        </span>
                      </span>
                      <span className="tabular-nums shrink-0 font-medium text-stone-900">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-stone-500">
                      Total {pesanan.ongkir === 0 ? '(gratis ongkir)' : `(termasuk ongkir ${formatRupiah(pesanan.ongkir)})`}
                    </p>
                    <p className="tabular-nums text-lg font-bold text-hutan-900">
                      {formatRupiah(pesanan.total)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPesanLagi(pesanan)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-800 hover:border-hutan-700"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Pesan Lagi
                    </button>
                    <a
                      href={linkWA}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-hutan-800 px-4 text-sm font-semibold text-white hover:bg-hutan-700"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Tanya via WA
                    </a>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <p className="mt-6 text-center text-sm text-stone-500">
        Catatan: Riwayat pesanan disimpan di memori browser perangkat ini (tanpa server), agar
        website mudah di-hosting di GitHub Pages.
      </p>
    </div>
  );
}
