import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  MessageCircle,
  Truck,
  Warehouse,
} from 'lucide-react';
import {
  DAFTAR_KATEGORI,
  DAFTAR_PRODUK,
  DAFTAR_PROMO,
  GAMBAR_ASET,
  KEUNTUNGAN_GROSIR,
  LANGKAH_PESAN,
  MEREK_CONTOH,
  ULASAN_CONTOH,
} from '../dataContoh';
import { PENGATURAN_TOKO } from '../pengaturan';
import type { HalamanId, Produk } from '../types';
import { buatLinkWhatsApp, formatRupiah } from '../utils/harga';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HeroScene3D } from '../components/HeroScene3D';
import { ProdukCard } from '../components/ProdukCard';
import { GambarAman } from '../components/GambarAman';
import { PinnedHorizontalSection } from '../components/PinnedHorizontalSection';

interface BerandaPageProps {
  onPindahHalaman: (halaman: HalamanId, kategoriId?: string) => void;
  onPilihProduk: (produk: Produk) => void;
  onTambahCepat: (produk: Produk) => void;
}

export function BerandaPage({
  onPindahHalaman,
  onPilihProduk,
  onTambahCepat,
}: BerandaPageProps) {
  const reducedMotion = useReducedMotion();
  const [scrollY, setScrollY] = useState(0);
  const [activeBenefit, setActiveBenefit] = useState(0);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const benefitRefs = useRef<(HTMLDivElement | null)[]>([]);

  const produkUnggulan = DAFTAR_PRODUK.filter((p) => p.unggulan).slice(0, 4);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setScrollY(0);
      return;
    }
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  // Pantau kartu keuntungan yang sedang aktif untuk pinned section laptop
  useEffect(() => {
    const els = benefitRefs.current.filter(Boolean) as HTMLDivElement[];
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            if (!Number.isNaN(idx)) setActiveBenefit(idx);
          }
        });
      },
      { rootMargin: '-32% 0px -45% 0px', threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const heroProgress = Math.min(1, scrollY / 520);
  const waUrl = buatLinkWhatsApp(PENGATURAN_TOKO.sapaanWhatsAppCepat);

  return (
    <div className="space-y-12 pb-10 sm:space-y-16 lg:space-y-20">
      {/* 1. HERO PARALLAX + 3D KARDUS & KARUNG BERAS */}
      <section className="relative overflow-x-clip border-b border-stone-200/70 bg-white pt-6 pb-8 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-16">
        {/* Lapisan parallax belakang halus */}
        <div
          aria-hidden="true"
          style={
            reducedMotion
              ? undefined
              : { transform: `translate3d(0, ${heroProgress * 42}px, 0)` }
          }
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-hutan-50 blur-3xl sm:h-[26rem] sm:w-[26rem]"
        />
        <div
          aria-hidden="true"
          style={
            reducedMotion
              ? undefined
              : { transform: `translate3d(0, ${heroProgress * -24}px, 0)` }
          }
          className="pointer-events-none absolute -bottom-20 -left-16 h-60 w-60 rounded-full bg-senja-50 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* HP: 1 kolom berurutan (judul, tombol, lalu objek 3D). Laptop: 2 kolom sejajar */}
          <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12 lg:gap-10">
            <div
              style={
                reducedMotion
                  ? undefined
                  : { transform: `translate3d(0, ${heroProgress * -16}px, 0)` }
              }
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-sm font-semibold text-hutan-700">
                Grosir &amp; eceran sembako · {PENGATURAN_TOKO.namaToko}
              </p>

              <h1 className="text-balance mt-2.5 font-display text-[clamp(1.85rem,5vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-stone-900">
                Stok warung lebih hemat dengan harga grosir otomatis
              </h1>

              <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-stone-600 sm:text-base">
                {PENGATURAN_TOKO.slogan} Pilih karung, dus, atau kilogram, lalu kirim daftar
                belanja langsung ke WhatsApp.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPindahHalaman('produk', 'semua')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-hutan-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-hutan-700 active:scale-[0.99]"
                >
                  Lihat Produk
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-800 transition-colors hover:border-hutan-700 hover:text-hutan-800"
                >
                  <MessageCircle className="h-4 w-4 text-hutan-700" aria-hidden="true" />
                  Tanya via WhatsApp
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-stone-200/80 pt-4 text-sm text-stone-600">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 shrink-0 text-senja-600" aria-hidden="true" />
                  Gratis ongkir min. {formatRupiah(PENGATURAN_TOKO.minimalGratisOngkir)}
                </span>
                <span aria-hidden="true" className="hidden text-stone-300 sm:inline">
                  |
                </span>
                <span className="flex items-center gap-1.5">
                  <Warehouse className="h-4 w-4 shrink-0 text-hutan-700" aria-hidden="true" />
                  Bisa diantar atau ambil di toko
                </span>
              </div>
            </div>

            {/* Objek 3D tampil sesudah tombol di HP */}
            <div className="h-[270px] sm:h-[340px] lg:col-span-6 lg:h-[420px]">
              <HeroScene3D scrollProgress={heroProgress} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROMO GESER SAMPING TERTAHAN (PINNED HORIZONTAL SCROLL) */}
      <PinnedHorizontalSection
        judul="Promo pilihan minggu ini"
        subjudul="Scroll ke bawah untuk menggeser semua promo sampai kartu terakhir."
      >
        {DAFTAR_PROMO.map((promo) => {
          const bgClass =
            promo.warna === 'hijau'
              ? 'bg-hutan-800'
              : promo.warna === 'oranye'
                ? 'bg-senja-700'
                : 'bg-stone-900';
          return (
            <button
              key={promo.id}
              type="button"
              onClick={() => {
                if (promo.targetProdukId) {
                  const p = DAFTAR_PRODUK.find((item) => item.id === promo.targetProdukId);
                  if (p) onPilihProduk(p);
                } else {
                  onPindahHalaman('produk', promo.targetKategoriId || 'semua');
                }
              }}
              className={`group relative flex min-h-[184px] w-[86vw] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-3xl p-4.5 text-left text-white transition-transform active:scale-[0.99] sm:min-h-[210px] sm:w-[420px] sm:max-w-none sm:p-6 lg:w-[460px] ${bgClass}`}
            >
              <div className="relative z-10 flex max-w-[72%] flex-col justify-between sm:max-w-[64%]">
                <div>
                  <p className="text-sm font-medium text-white/85">{promo.label}</p>
                  <h3 className="mt-1 font-display text-lg font-bold leading-snug sm:text-2xl">
                    {promo.judul}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                    {promo.subjudul}
                  </p>
                </div>
                <span className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 group-hover:underline">
                  Lihat detail
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <div className="absolute inset-y-0 right-0 w-[38%] overflow-hidden sm:w-[42%]">
                <GambarAman
                  src={promo.gambar}
                  alt={promo.judul}
                  containerClassName="h-full w-full"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${
                    promo.warna === 'hijau'
                      ? 'from-hutan-800 via-hutan-800/55 to-transparent'
                      : promo.warna === 'oranye'
                        ? 'from-senja-700 via-senja-700/55 to-transparent'
                        : 'from-stone-900 via-stone-900/55 to-transparent'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </PinnedHorizontalSection>

      {/* 3. KATEGORI GESER SAMPING TERTAHAN (PINNED HORIZONTAL SCROLL) */}
      <PinnedHorizontalSection
        judul="Kategori sembako"
        subjudul="Scroll terus untuk menjelajahi seluruh kategori hingga kartu terakhir."
        aksiKanan={
          <button
            type="button"
            onClick={() => onPindahHalaman('produk', 'semua')}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap px-1 text-sm font-semibold text-hutan-800 hover:underline"
          >
            Semua produk
          </button>
        }
      >
        {DAFTAR_KATEGORI.filter((k) => k.id !== 'semua').map((kat) => (
          <button
            key={kat.id}
            type="button"
            onClick={() => onPindahHalaman('produk', kat.id)}
            className="group flex w-[148px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white text-left transition-colors hover:border-hutan-700 sm:w-[180px] lg:w-[205px]"
          >
            <div className="aspect-[4/3] max-h-[34svh] w-full overflow-hidden bg-stone-50">
              <GambarAman
                src={kat.gambar}
                alt={kat.nama}
                containerClassName="h-full w-full"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-3 sm:p-3.5">
              <p className="truncate text-sm font-semibold text-stone-900">{kat.nama}</p>
              <p className="mt-0.5 truncate text-sm text-stone-500">{kat.ringkas}</p>
            </div>
          </button>
        ))}
      </PinnedHorizontalSection>

      {/* 4. PRODUK UNGGULAN (1 kol <390px, 2 kol HP, 3 kol tablet, 4 kol laptop) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Paling sering dipesan
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Ketuk kartu untuk melihat tabel harga grosir 1, 5, dan 10 satuan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPindahHalaman('produk', 'semua')}
            className="hidden min-h-[44px] items-center whitespace-nowrap text-sm font-semibold text-hutan-800 hover:underline sm:inline-flex"
          >
            Lihat katalog lengkap
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 min-[390px]:gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {produkUnggulan.map((produk) => (
            <ProdukCard
              key={produk.id}
              produk={produk}
              onPilih={onPilihProduk}
              onTambahCepat={onTambahCepat}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => onPindahHalaman('produk', 'semua')}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:border-hutan-700 sm:hidden"
        >
          Lihat semua produk ({DAFTAR_PRODUK.length})
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      {/* 5. PINNED SECTION: KEUNTUNGAN BELANJA GROSIR (1 kolom di HP & tablet) */}
      <section className="border-y border-stone-200/70 bg-hutan-50/60 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <p className="text-sm font-semibold text-hutan-700">Keuntungan belanja grosir</p>
              <h2 className="text-balance mt-2 font-display text-2xl font-bold leading-tight text-stone-900 sm:text-3xl lg:text-4xl">
                Dirancang agar kulakan warung terasa jauh lebih ringkas
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                Semua hitungan harga grosir bertingkat, satuan kemasan, dan ongkos kirim langsung
                terbuka di layar HP sebelum Anda menghubungi admin.
              </p>

              <div className="mt-5 flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
                {KEUNTUNGAN_GROSIR.map((item, idx) => {
                  const aktif = activeBenefit === idx;
                  return (
                    <button
                      key={item.nomor}
                      type="button"
                      onClick={() => {
                        setActiveBenefit(idx);
                        benefitRefs.current[idx]?.scrollIntoView({
                          behavior: reducedMotion ? 'auto' : 'smooth',
                          block: 'center',
                        });
                      }}
                      className={`flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-left text-sm font-medium transition-colors ${
                        aktif
                          ? 'bg-hutan-800 text-white'
                          : 'bg-white text-stone-700 hover:bg-hutan-100/70 lg:bg-transparent'
                      }`}
                    >
                      <span className="tabular-nums font-bold">{item.nomor}</span>
                      <span className="hidden lg:inline">{item.judul}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {KEUNTUNGAN_GROSIR.map((item, idx) => {
                const aktif = activeBenefit === idx;
                return (
                  <div
                    key={item.nomor}
                    data-idx={idx}
                    ref={(el) => {
                      benefitRefs.current[idx] = el;
                    }}
                    className={`rounded-3xl border p-5 transition-all sm:p-7 ${
                      aktif
                        ? 'border-hutan-700/40 bg-white shadow-[0_14px_32px_-16px_rgba(20,69,47,0.18)]'
                        : 'border-stone-200/80 bg-white/85'
                    }`}
                  >
                    <p className="tabular-nums text-sm font-bold text-senja-700">
                      Keuntungan {item.nomor}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-stone-900 sm:text-2xl">
                      {item.judul}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                      {item.deskripsi}
                    </p>
                    <p className="mt-4 border-t border-stone-100 pt-3 text-sm font-semibold text-hutan-800">
                      {item.poin}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. BENTO GRID (1 kol HP, 2 kol tablet, 4 kol laptop) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Kenapa pesan di {PENGATURAN_TOKO.namaToko}
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Gudang bersih, barang tertata rapi, dan layanan mudah dijangkau dari HP.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          {/* Kotak besar utama: Suasana gudang */}
          <div className="relative min-h-[240px] overflow-hidden rounded-3xl bg-stone-900 md:col-span-2 lg:row-span-2 lg:min-h-[380px]">
            <GambarAman
              src={GAMBAR_ASET.gudang}
              alt="Suasana gudang Toko Grosir Contoh"
              containerClassName="h-full w-full"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
              <p className="text-sm font-medium text-white/85">Suasana gudang (foto ilustrasi)</p>
              <h3 className="mt-1 font-display text-xl font-bold sm:text-2xl">
                Stok sembako diputar rutin agar tetap segar
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/90">
                Beras, minyak goreng, gula, dan mi instan disimpan di rak kering berpalet kayu.
              </p>
            </div>
          </div>

          {/* Kotak 2 */}
          <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200/80 bg-hutan-800 p-5 text-white">
            <p className="text-sm font-medium text-hutan-100">Skala harga</p>
            <div className="mt-6">
              <p className="tabular-nums font-display text-3xl font-bold sm:text-4xl">3 tier</p>
              <p className="mt-1 text-sm text-hutan-100">
                Eceran, grosir, dan partai langsung otomatis dihitung.
              </p>
            </div>
          </div>

          {/* Kotak 3 */}
          <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-5">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-stone-50">
              <GambarAman
                src={GAMBAR_ASET.minyak}
                alt="Stok minyak goreng jernih"
                containerClassName="h-full w-full"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="mt-3">
              <h3 className="font-sans text-base font-bold text-stone-900">Satuan jelas</h3>
              <p className="mt-0.5 text-sm text-stone-600">Karung, dus, kg, liter, dan tray.</p>
            </div>
          </div>

          {/* Kotak 4 lebar */}
          <div className="flex items-center justify-between gap-4 overflow-hidden rounded-3xl border border-senja-100 bg-senja-50 p-5 sm:p-6 md:col-span-2">
            <div className="min-w-0 max-w-sm">
              <p className="text-sm font-semibold text-senja-700">Pengiriman &amp; pengambilan</p>
              <h3 className="mt-1 font-display text-lg font-bold text-stone-900 sm:text-xl">
                Pilih antar kurir toko atau ambil sendiri
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Gratis ongkir area dalam kota untuk total belanja minimal{' '}
                {formatRupiah(PENGATURAN_TOKO.minimalGratisOngkir)}.
              </p>
            </div>
            <div className="hidden h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-white sm:block">
              <GambarAman
                src={GAMBAR_ASET.miInstan}
                alt="Kardus paket sembako"
                containerClassName="h-full w-full"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. STICKY STACKING CARDS: CARA PESAN */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold text-hutan-700">Cara pesan mudah</p>
          <h2 className="text-balance mt-1.5 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Empat langkah singkat dari pilih barang sampai kirim WhatsApp
          </h2>
        </div>

        <div className="mt-8 space-y-5 pb-4">
          {LANGKAH_PESAN.map((langkah, idx) => {
            const topOffset = (isDesktop ? 76 : 16) + idx * 14;
            const palette =
              idx === 0
                ? 'bg-white border-stone-200 text-stone-900'
                : idx === 1
                  ? 'bg-hutan-50 border-hutan-200 text-stone-900'
                  : idx === 2
                    ? 'bg-senja-50 border-senja-100 text-stone-900'
                    : 'bg-hutan-800 border-hutan-800 text-white';
            return (
              <div
                key={langkah.nomor}
                style={{ top: `${topOffset}px`, zIndex: 10 + idx }}
                className={`sticky rounded-3xl border p-5 shadow-[0_-6px_20px_-14px_rgba(0,0,0,0.12)] sm:p-8 ${palette}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-bold sm:text-2xl">
                    {langkah.nomor}. {langkah.judul}
                  </h3>
                  <span
                    className={`tabular-nums shrink-0 text-sm font-medium ${
                      idx === 3 ? 'text-hutan-100' : 'text-stone-500'
                    }`}
                  >
                    Langkah {idx + 1}/4
                  </span>
                </div>
                <p
                  className={`mt-3 max-w-2xl text-sm leading-relaxed sm:text-[15px] ${
                    idx === 3 ? 'text-hutan-50' : 'text-stone-600'
                  }`}
                >
                  {langkah.deskripsi}
                </p>
                <p
                  className={`mt-4 border-t pt-3 text-sm font-medium ${
                    idx === 3
                      ? 'border-white/20 text-senja-100'
                      : 'border-stone-200/80 text-hutan-800'
                  }`}
                >
                  {langkah.catatan}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. MARQUEE MEREK & ULASAN (BERLABEL CONTOH, BERJALAN SENDIRI TANPA PIN) */}
      <section className="overflow-x-clip border-t border-stone-200/70 bg-stone-50/70 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Merek &amp; cerita pelanggan
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Sentuh atau arahkan kursor untuk menghentikan laju sementara. Semua nama dan ulasan
                di bawah adalah <strong className="font-semibold text-stone-800">data contoh</strong>.
              </p>
            </div>
            <span className="text-sm font-semibold text-senja-700">Label: Data Contoh</span>
          </div>
        </div>

        <div className="marquee-group mt-6 overflow-x-clip py-1" aria-label="Daftar merek contoh">
          <div className="marquee-track-left gap-3">
            {[...MEREK_CONTOH, ...MEREK_CONTOH].map((merek, i) => (
              <div
                key={`m-${i}`}
                className="flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700"
              >
                <span>{merek}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="marquee-group mt-4 overflow-x-clip py-1" aria-label="Daftar ulasan contoh">
          <div className="marquee-track-right gap-4">
            {[...ULASAN_CONTOH, ...ULASAN_CONTOH].map((ulasan, i) => (
              <figure
                key={`u-${i}`}
                className="w-[280px] shrink-0 rounded-2xl border border-stone-200 bg-white p-4 sm:w-[340px] sm:p-5"
              >
                <blockquote className="text-sm leading-relaxed text-stone-700">
                  “{ulasan.isi}”
                </blockquote>
                <figcaption className="mt-3 border-t border-stone-100 pt-2.5 text-sm">
                  <span className="font-semibold text-stone-900">{ulasan.nama}</span>
                  <span className="mx-1.5 text-stone-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-stone-500">{ulasan.usaha}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
