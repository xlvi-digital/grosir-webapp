import { useState } from 'react';
import {
  ArrowRight,
  Copy,
  MessageCircle,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { DAFTAR_PRODUK } from '../dataContoh';
import { PENGATURAN_TOKO } from '../pengaturan';
import type { HalamanId, ItemKeranjang, MetodePengiriman, Pesanan } from '../types';
import {
  buatLinkWhatsApp,
  formatRupiah,
  hitungRingkasanKeranjang,
  susunPesanPesananWA,
} from '../utils/harga';
import { SwipeCartItem } from '../components/SwipeCartItem';

interface KeranjangPageProps {
  keranjang: ItemKeranjang[];
  onUbahQty: (produkId: string, qtyBaru: number) => void;
  onHapusItem: (produkId: string) => void;
  onBuatPesanan: (pesanan: Pesanan) => void;
  onPindahHalaman: (halaman: HalamanId) => void;
  onToast: (pesan: string) => void;
}

export function KeranjangPage({
  keranjang,
  onUbahQty,
  onHapusItem,
  onBuatPesanan,
  onPindahHalaman,
  onToast,
}: KeranjangPageProps) {
  const [metode, setMetode] = useState<MetodePengiriman>('antar');
  const [namaPemesan, setNamaPemesan] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [catatan, setCatatan] = useState('');
  const [errorForm, setErrorForm] = useState('');

  const ringkasan = hitungRingkasanKeranjang(keranjang, DAFTAR_PRODUK, metode);
  const progressGratisOngkir = Math.min(
    100,
    Math.round((ringkasan.subtotal / PENGATURAN_TOKO.minimalGratisOngkir) * 100)
  );

  const susunObjekPesanan = (): Pesanan => {
    const nomorAcak = String(Math.floor(1000 + Math.random() * 9000));
    const tanggal = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    return {
      id: `GC-${new Date().getFullYear()}-${nomorAcak}`,
      tanggal,
      status: 'Menunggu konfirmasi',
      metode,
      namaPemesan: namaPemesan.trim(),
      noHp: noHp.trim(),
      alamat: metode === 'antar' ? alamat.trim() : 'Ambil di toko',
      catatan: catatan.trim(),
      items: ringkasan.detail.map((d) => ({
        produkId: d.produk.id,
        nama: d.produk.nama,
        satuan: d.produk.satuan,
        qty: d.item.qty,
        hargaSatuan: d.hargaSatuan,
        subtotal: d.barisTotal,
      })),
      subtotal: ringkasan.subtotal,
      hematGrosir: ringkasan.hematGrosir,
      ongkir: ringkasan.ongkir,
      total: ringkasan.total,
    };
  };

  const validasiForm = (): boolean => {
    if (!namaPemesan.trim()) {
      setErrorForm('Mohon isi nama pemesan atau nama warung.');
      return false;
    }
    if (metode === 'antar' && !alamat.trim()) {
      setErrorForm('Mohon isi alamat lengkap pengantaran.');
      return false;
    }
    setErrorForm('');
    return true;
  };

  const handlePesanWA = () => {
    if (!validasiForm()) return;
    const pesanan = susunObjekPesanan();
    const pesanWA = susunPesanPesananWA(pesanan);
    const url = buatLinkWhatsApp(pesanWA);
    onBuatPesanan(pesanan);

    // Gunakan anchor link klik langsung (menghindari window.open popup blocker)
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleSalinPesan = async () => {
    const pesanan = susunObjekPesanan();
    const pesanWA = susunPesanPesananWA(pesanan);
    try {
      await navigator.clipboard.writeText(pesanWA);
      onToast('Daftar belanja disalin ke clipboard');
    } catch {
      onToast('Gagal menyalin otomatis, coba gunakan tombol WhatsApp');
    }
  };

  if (ringkasan.detail.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-hutan-50 text-hutan-800">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-stone-900">
          Keranjang masih kosong
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Pilih beras, minyak goreng, gula, atau mi instan dulu untuk melihat hitungan harga grosir
          otomatis.
        </p>
        <button
          type="button"
          onClick={() => onPindahHalaman('produk')}
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-hutan-800 px-6 text-sm font-semibold text-white hover:bg-hutan-700"
        >
          Mulai Belanja Sembako
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Keranjang Belanja
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Geser item ke kiri di HP untuk menghapus, atau tekan tombol tempat sampah.
          </p>
        </div>
        <span className="tabular-nums text-sm font-semibold text-hutan-800">
          {ringkasan.jumlahUnit} satuan
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Daftar item keranjang */}
        <div className="space-y-3 lg:col-span-7">
          {/* Bar info gratis ongkir */}
          <div className="rounded-2xl border border-hutan-100 bg-hutan-50/70 p-4">
            <div className="flex items-center justify-between gap-3 text-sm font-medium">
              <span className="text-hutan-900">
                {ringkasan.gratisOngkir
                  ? 'Selamat! Belanja Anda memenuhi syarat gratis ongkir dalam kota.'
                  : `Tambah ${formatRupiah(ringkasan.kurangGratisOngkir)} lagi untuk gratis ongkir`}
              </span>
              <span className="tabular-nums shrink-0 font-bold text-hutan-800">
                {progressGratisOngkir}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-hutan-100">
              <div
                style={{ width: `${progressGratisOngkir}%` }}
                className="h-full rounded-full bg-hutan-700 transition-all duration-300"
              />
            </div>
          </div>

          {ringkasan.detail.map((baris) => (
            <SwipeCartItem
              key={baris.produk.id}
              produk={baris.produk}
              qty={baris.item.qty}
              tier={baris.tier}
              barisTotal={baris.barisTotal}
              hematBaris={baris.hematBaris}
              nextTier={baris.nextTier}
              onUbahQty={onUbahQty}
              onHapus={onHapusItem}
            />
          ))}
        </div>

        {/* Form pengiriman & ringkasan total */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5">
          {/* Pilihan diantar / diambil */}
          <div className="rounded-3xl border border-stone-200 bg-white p-5">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Pilih cara terima barang
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
              <button
                type="button"
                onClick={() => setMetode('antar')}
                className={`flex min-h-[76px] flex-col items-start rounded-2xl border p-3.5 text-left transition-colors ${
                  metode === 'antar'
                    ? 'border-hutan-800 bg-hutan-800 text-white'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-hutan-600'
                }`}
              >
                <Truck className="h-5 w-5" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold">Diantar kurir</span>
                <span
                  className={`text-sm ${metode === 'antar' ? 'text-hutan-100' : 'text-stone-500'}`}
                >
                  {ringkasan.gratisOngkir
                    ? 'Gratis ongkir'
                    : formatRupiah(PENGATURAN_TOKO.ongkirStandar)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMetode('ambil')}
                className={`flex min-h-[76px] flex-col items-start rounded-2xl border p-3.5 text-left transition-colors ${
                  metode === 'ambil'
                    ? 'border-hutan-800 bg-hutan-800 text-white'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-hutan-600'
                }`}
              >
                <Store className="h-5 w-5" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold">Ambil di toko</span>
                <span
                  className={`text-sm ${metode === 'ambil' ? 'text-hutan-100' : 'text-stone-500'}`}
                >
                  Rp0 · Tanpa antre
                </span>
              </button>
            </div>

            {metode === 'ambil' && (
              <p className="mt-3 rounded-xl bg-stone-50 p-3 text-sm leading-relaxed text-stone-600">
                Alamat gudang: {PENGATURAN_TOKO.alamat}. Jam buka: {PENGATURAN_TOKO.jamBuka}.
              </p>
            )}

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="input-nama"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Nama pemesan / warung *
                </label>
                <input
                  id="input-nama"
                  type="text"
                  value={namaPemesan}
                  onChange={(e) => setNamaPemesan(e.target.value)}
                  placeholder="Contoh: Ibu Siti - Warung Mawar"
                  className="mt-1 h-11 w-full rounded-xl border border-stone-200 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-hutan-700 focus:outline-none focus:ring-2 focus:ring-hutan-100"
                />
              </div>

              <div>
                <label
                  htmlFor="input-hp"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Nomor HP / WhatsApp (opsional)
                </label>
                <input
                  id="input-hp"
                  type="tel"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  placeholder="08xx-xxxx-xxxx"
                  className="mt-1 h-11 w-full rounded-xl border border-stone-200 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-hutan-700 focus:outline-none focus:ring-2 focus:ring-hutan-100"
                />
              </div>

              {metode === 'antar' && (
                <div>
                  <label
                    htmlFor="input-alamat"
                    className="block text-sm font-semibold text-stone-700"
                  >
                    Alamat pengantaran lengkap *
                  </label>
                  <textarea
                    id="input-alamat"
                    rows={2}
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Jalan, nomor rumah/warung, patokan dekat..."
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-hutan-700 focus:outline-none focus:ring-2 focus:ring-hutan-100"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="input-catatan"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Catatan tambahan (opsional)
                </label>
                <input
                  id="input-catatan"
                  type="text"
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Contoh: minta rasa goreng semua, kirim pagi"
                  className="mt-1 h-11 w-full rounded-xl border border-stone-200 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-hutan-700 focus:outline-none focus:ring-2 focus:ring-hutan-100"
                />
              </div>
            </div>

            {errorForm && (
              <p className="mt-3 text-sm font-semibold text-senja-700" role="alert">
                {errorForm}
              </p>
            )}
          </div>

          {/* Ringkasan harga & tombol WA */}
          <div className="rounded-3xl border border-stone-200 bg-white p-5">
            <h2 className="font-display text-lg font-bold text-stone-900">Ringkasan total</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-2 text-stone-600">
                <dt>Subtotal barang</dt>
                <dd className="tabular-nums font-medium text-stone-900">
                  {formatRupiah(ringkasan.subtotal)}
                </dd>
              </div>
              {ringkasan.hematGrosir > 0 && (
                <div className="flex justify-between gap-2 text-senja-700">
                  <dt>Hemat harga grosir</dt>
                  <dd className="tabular-nums font-semibold">
                    -{formatRupiah(ringkasan.hematGrosir)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-2 text-stone-600">
                <dt>
                  Ongkos kirim ({metode === 'antar' ? 'Diantar' : 'Ambil di toko'})
                </dt>
                <dd className="tabular-nums shrink-0 font-medium text-stone-900">
                  {ringkasan.ongkir === 0 ? 'Gratis (Rp0)' : formatRupiah(ringkasan.ongkir)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-stone-200 pt-3 text-base font-bold text-stone-900">
                <dt>Total belanja</dt>
                <dd className="tabular-nums text-hutan-900">{formatRupiah(ringkasan.total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handlePesanWA}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-hutan-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-hutan-700 active:scale-[0.99]"
            >
              <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
              Pesan via WhatsApp
            </button>

            <button
              type="button"
              onClick={handleSalinPesan}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Salin format pesan
            </button>

            <p className="mt-3 text-center text-sm leading-relaxed text-stone-500">
              Pemesanan masih simulasi tanpa potong saldo otomatis. Konfirmasi pembayaran
              dilakukan langsung di WhatsApp toko.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
