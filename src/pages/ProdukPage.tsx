import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { DAFTAR_KATEGORI, DAFTAR_PRODUK } from '../dataContoh';
import type { Produk } from '../types';
import { getHargaTermurah } from '../utils/harga';
import { ProdukCard } from '../components/ProdukCard';
import { SkeletonProdukGrid } from '../components/Skeletons';

interface ProdukPageProps {
  kategoriAwal: string;
  onGantiKategori: (id: string) => void;
  onPilihProduk: (produk: Produk) => void;
  onTambahCepat: (produk: Produk) => void;
}

type Urutan = 'relevan' | 'termurah' | 'grosir';

export function ProdukPage({
  kategoriAwal,
  onGantiKategori,
  onPilihProduk,
  onTambahCepat,
}: ProdukPageProps) {
  const [kataKunci, setKataKunci] = useState('');
  const [urutan, setUrutan] = useState<Urutan>('relevan');
  const [memuat, setMemuat] = useState(true);

  // Efek skeleton loading singkat saat halaman dibuka atau filter berganti
  useEffect(() => {
    setMemuat(true);
    const t = window.setTimeout(() => setMemuat(false), 260);
    return () => window.clearTimeout(t);
  }, [kategoriAwal, urutan]);

  const hasilProduk = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    const list = DAFTAR_PRODUK.filter((p) => {
      const cocokKat = kategoriAwal === 'semua' || p.kategoriId === kategoriAwal;
      if (!cocokKat) return false;
      if (!q) return true;
      return (
        p.nama.toLowerCase().includes(q) ||
        p.merek.toLowerCase().includes(q) ||
        p.satuan.toLowerCase().includes(q) ||
        p.deskripsi.toLowerCase().includes(q)
      );
    });

    if (urutan === 'termurah') {
      return [...list].sort((a, b) => a.hargaEceran - b.hargaEceran);
    }
    if (urutan === 'grosir') {
      return [...list].sort(
        (a, b) =>
          (b.hargaEceran - getHargaTermurah(b)) / b.hargaEceran -
          (a.hargaEceran - getHargaTermurah(a)) / a.hargaEceran
      );
    }
    return list;
  }, [kategoriAwal, kataKunci, urutan]);

  const kategoriAktifNama =
    DAFTAR_KATEGORI.find((k) => k.id === kategoriAwal)?.nama || 'Semua';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Katalog Sembako
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Menampilkan {hasilProduk.length} produk contoh · Kategori {kategoriAktifNama}.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-600">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
          <span className="sr-only">Urutkan produk</span>
          <select
            value={urutan}
            onChange={(e) => setUrutan(e.target.value as Urutan)}
            className="min-h-[44px] rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium text-stone-800 focus:border-hutan-700 focus:outline-none"
          >
            <option value="relevan">Urutan: Rekomendasi</option>
            <option value="termurah">Harga eceran termurah</option>
            <option value="grosir">Potongan grosir terbesar</option>
          </select>
        </label>
      </div>

      {/* Kotak pencarian */}
      <div className="relative mt-4">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-stone-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
          placeholder="Cari beras, minyak goreng, gula, telur, mi instan..."
          aria-label="Cari produk sembako"
          className="h-12 w-full rounded-2xl border border-stone-200 bg-white pl-10 pr-12 text-sm text-stone-900 placeholder:text-stone-400 focus:border-hutan-700 focus:outline-none focus:ring-2 focus:ring-hutan-100"
        />
        {kataKunci && (
          <button
            type="button"
            onClick={() => setKataKunci('')}
            aria-label="Hapus kata pencarian"
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filter kategori horizontal scroll */}
      <div className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto pb-1">
        {DAFTAR_KATEGORI.map((kat) => {
          const aktif = kategoriAwal === kat.id;
          return (
            <button
              key={kat.id}
              type="button"
              onClick={() => onGantiKategori(kat.id)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition-colors ${
                aktif
                  ? 'bg-hutan-800 text-white'
                  : 'border border-stone-200 bg-white text-stone-700 hover:border-hutan-600'
              }`}
            >
              {kat.nama}
            </button>
          );
        })}
      </div>

      {/* Daftar produk */}
      <div className="mt-6">
        {memuat ? (
          <SkeletonProdukGrid jumlah={8} />
        ) : hasilProduk.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-stone-50/70 px-6 py-12 text-center">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Produk tidak ditemukan
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Coba ganti kata kunci atau tampilkan semua kategori sembako.
            </p>
            <button
              type="button"
              onClick={() => {
                setKataKunci('');
                onGantiKategori('semua');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-hutan-800 px-5 text-sm font-semibold text-white hover:bg-hutan-700"
            >
              Reset pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 min-[390px]:gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {hasilProduk.map((produk) => (
              <ProdukCard
                key={produk.id}
                produk={produk}
                onPilih={onPilihProduk}
                onTambahCepat={onTambahCepat}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
