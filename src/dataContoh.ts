/**
 * ============================================================
 * FILE DATA CONTOH (PRODUK, HARGA, STOK, PROMO, ULASAN)
 * ============================================================
 * Semua gambar diambil dari folder src/assets/images/
 * supaya tetap tampil rapi setelah website di-hosting
 * di GitHub Pages maupun di tempat lain.
 *
 * Cara mengganti gambar:
 * 1. Siapkan foto baru (format .jpg atau .png, ukuran disarankan < 300 KB).
 * 2. Ganti file di folder src/assets/images/ dengan nama yang sama,
 *    ATAU tambahkan file baru lalu ubah baris `import` di bawah.
 */

import berasImg from './assets/images/beras.jpg';
import minyakImg from './assets/images/minyak.jpg';
import gulaImg from './assets/images/gula.jpg';
import telurImg from './assets/images/telur.jpg';
import tepungImg from './assets/images/tepung.jpg';
import miInstanImg from './assets/images/mi-instan.jpg';
import kopiImg from './assets/images/kopi.jpg';
import sabunImg from './assets/images/sabun.jpg';
import gudangImg from './assets/images/gudang.jpg';
import cadangan3dImg from './assets/images/kardus-beras-cadangan.jpg';

import type {
  FaqItem,
  Kategori,
  KeuntunganGrosir,
  LangkahPesan,
  Pesanan,
  Produk,
  Promo,
  UlasanContoh,
} from './types';

export const GAMBAR_ASET = {
  gudang: gudangImg,
  cadangan3d: cadangan3dImg,
  beras: berasImg,
  minyak: minyakImg,
  gula: gulaImg,
  telur: telurImg,
  tepung: tepungImg,
  miInstan: miInstanImg,
  kopi: kopiImg,
  sabun: sabunImg,
};

export const DAFTAR_KATEGORI: Kategori[] = [
  { id: 'semua', nama: 'Semua', ringkas: 'Seluruh produk', gambar: gudangImg },
  { id: 'beras', nama: 'Beras', ringkas: 'Karung 5–25 kg', gambar: berasImg },
  { id: 'minyak', nama: 'Minyak Goreng', ringkas: 'Botol & pouch', gambar: minyakImg },
  { id: 'gula', nama: 'Gula Pasir', ringkas: 'Kilogram & zak', gambar: gulaImg },
  { id: 'telur', nama: 'Telur', ringkas: 'Tray segar', gambar: telurImg },
  { id: 'tepung', nama: 'Tepung', ringkas: 'Terigu serbaguna', gambar: tepungImg },
  { id: 'mi', nama: 'Mi Instan', ringkas: 'Per dus grosir', gambar: miInstanImg },
  { id: 'kopi', nama: 'Kopi', ringkas: 'Bubuk & sachet', gambar: kopiImg },
  { id: 'sabun', nama: 'Sabun & Deterjen', ringkas: 'Kebersihan rumah', gambar: sabunImg },
];

export const DAFTAR_PRODUK: Produk[] = [
  {
    id: 'beras-pulen-25kg',
    nama: 'Beras Pulen Medium',
    kategoriId: 'beras',
    merek: 'Cap Padi Contoh',
    satuan: 'karung',
    isiKemasan: '1 karung (25 kg)',
    minimalOrder: 1,
    stok: 'tersedia',
    sisaStok: 42,
    hargaEceran: 325000,
    tierHarga: [
      { minQty: 1, harga: 325000, label: 'Eceran' },
      { minQty: 5, harga: 315000, label: 'Grosir' },
      { minQty: 10, harga: 305000, label: 'Partai' },
    ],
    gambar: berasImg,
    deskripsi:
      'Beras pulen putih bersih dengan butiran utuh dan wangi alami. Cocok untuk warung makan, katering, dan stok sembako keluarga.',
    unggulan: true,
  },
  {
    id: 'minyak-goreng-dus',
    nama: 'Minyak Goreng Sawit Jernih',
    kategoriId: 'minyak',
    merek: 'Surya Emas Contoh',
    satuan: 'dus',
    isiKemasan: '1 dus (12 liter · 6 pouch × 2 L)',
    minimalOrder: 1,
    stok: 'tersedia',
    sisaStok: 36,
    hargaEceran: 216000,
    tierHarga: [
      { minQty: 1, harga: 216000, label: 'Eceran' },
      { minQty: 5, harga: 208000, label: 'Grosir' },
      { minQty: 10, harga: 201000, label: 'Partai' },
    ],
    gambar: minyakImg,
    deskripsi:
      'Minyak goreng kelapa sawit dua kali penyaringan, warna kuning jernih dan tidak mudah menghitam saat menggoreng berulang.',
    unggulan: true,
  },
  {
    id: 'gula-pasir-kg',
    nama: 'Gula Pasir Putih Kristal',
    kategoriId: 'gula',
    merek: 'Tebu Manis Contoh',
    satuan: 'kg',
    isiKemasan: 'Kemasan rapat 1 kg',
    minimalOrder: 2,
    stok: 'tersedia',
    sisaStok: 120,
    hargaEceran: 17500,
    tierHarga: [
      { minQty: 2, harga: 17500, label: 'Minimal' },
      { minQty: 10, harga: 16800, label: 'Grosir' },
      { minQty: 25, harga: 16200, label: 'Partai' },
    ],
    gambar: gulaImg,
    deskripsi:
      'Gula tebu kristal putih kering, mudah larut untuk minuman warung kopi, adonan kue, maupun kebutuhan dapur harian.',
    unggulan: false,
  },
  {
    id: 'telur-ayam-tray',
    nama: 'Telur Ayam Negeri Segar',
    kategoriId: 'telur',
    merek: 'Farm Lokal Contoh',
    satuan: 'tray',
    isiKemasan: '1 tray (30 butir · ±1,9 kg)',
    minimalOrder: 1,
    stok: 'menipis',
    sisaStok: 8,
    hargaEceran: 56000,
    tierHarga: [
      { minQty: 1, harga: 56000, label: 'Eceran' },
      { minQty: 5, harga: 53500, label: 'Grosir' },
      { minQty: 10, harga: 51500, label: 'Partai' },
    ],
    gambar: telurImg,
    deskripsi:
      'Telur ayam pilihan sortiran harian, cangkang bersih dan tebal. Dipacking rapi menggunakan tray karton agar aman diantar.',
    unggulan: false,
  },
  {
    id: 'tepung-terigu-kg',
    nama: 'Tepung Terigu Serbaguna',
    kategoriId: 'tepung',
    merek: 'Gandum Harum Contoh',
    satuan: 'kg',
    isiKemasan: 'Kemasan kertas 1 kg',
    minimalOrder: 2,
    stok: 'tersedia',
    sisaStok: 95,
    hargaEceran: 12500,
    tierHarga: [
      { minQty: 2, harga: 12500, label: 'Minimal' },
      { minQty: 10, harga: 11800, label: 'Grosir' },
      { minQty: 25, harga: 11200, label: 'Partai' },
    ],
    gambar: tepungImg,
    deskripsi:
      'Tepung terigu protein sedang, halus dan tidak menggumpal. Cocok untuk gorengan, roti rumahan, dan adonan jajanan pasar.',
    unggulan: false,
  },
  {
    id: 'mi-instan-dus',
    nama: 'Mi Instan Goreng & Kuah Campur',
    kategoriId: 'mi',
    merek: 'Rasa Nusantara Contoh',
    satuan: 'dus',
    isiKemasan: '1 dus (40 bungkus)',
    minimalOrder: 1,
    stok: 'tersedia',
    sisaStok: 54,
    hargaEceran: 118000,
    tierHarga: [
      { minQty: 1, harga: 118000, label: 'Eceran' },
      { minQty: 5, harga: 113000, label: 'Grosir' },
      { minQty: 10, harga: 108000, label: 'Partai' },
    ],
    gambar: miInstanImg,
    deskripsi:
      'Mi instan favorit warung kelontong dalam dus karton kokoh. Tersedia varian goreng original maupun kuah soto dan ayam bawang.',
    unggulan: true,
  },
  {
    id: 'kopi-bubuk-pack',
    nama: 'Kopi Bubuk Hitam Robusta',
    kategoriId: 'kopi',
    merek: 'Sangrai Pagi Contoh',
    satuan: 'pack',
    isiKemasan: '1 pack (500 gram · 2 pouch)',
    minimalOrder: 1,
    stok: 'tersedia',
    sisaStok: 30,
    hargaEceran: 48000,
    tierHarga: [
      { minQty: 1, harga: 48000, label: 'Eceran' },
      { minQty: 5, harga: 45000, label: 'Grosir' },
      { minQty: 10, harga: 42500, label: 'Partai' },
    ],
    gambar: kopiImg,
    deskripsi:
      'Kopi bubuk hitam sangrai sedang dengan aroma wangi dan rasa mantap. Disukai pemilik warung kopi dan angkringan.',
    unggulan: true,
  },
  {
    id: 'sabun-deterjen-dus',
    nama: 'Sabun Mandi & Deterjen Cair',
    kategoriId: 'sabun',
    merek: 'Bersih Wangi Contoh',
    satuan: 'dus',
    isiKemasan: '1 dus (12 pouch deterjen + 24 batang sabun)',
    minimalOrder: 1,
    stok: 'menipis',
    sisaStok: 6,
    hargaEceran: 145000,
    tierHarga: [
      { minQty: 1, harga: 145000, label: 'Eceran' },
      { minQty: 3, harga: 138000, label: 'Grosir' },
      { minQty: 6, harga: 132000, label: 'Partai' },
    ],
    gambar: sabunImg,
    deskripsi:
      'Paket hemat perlengkapan kebersihan untuk stok rumah tangga atau rak toko kelontong. Wangi lembut dan busa melimpah.',
    unggulan: false,
  },
  {
    id: 'beras-keluarga-5kg',
    nama: 'Beras Setra Ramos Kemasan Kecil',
    kategoriId: 'beras',
    merek: 'Cap Padi Contoh',
    satuan: 'kg',
    isiKemasan: 'Minimal beli 5 kg (zak kecil)',
    minimalOrder: 5,
    stok: 'habis',
    sisaStok: 0,
    hargaEceran: 14500,
    tierHarga: [
      { minQty: 5, harga: 14500, label: 'Minimal' },
      { minQty: 20, harga: 13800, label: 'Grosir' },
      { minQty: 50, harga: 13200, label: 'Partai' },
    ],
    gambar: berasImg,
    deskripsi:
      'Stok contoh sedang habis sementara untuk menunjukkan tampilan status habis di katalog. Hubungi WhatsApp untuk info restock.',
    unggulan: false,
  },
  {
    id: 'minyak-botol-liter',
    nama: 'Minyak Goreng Botol 1 Liter',
    kategoriId: 'minyak',
    merek: 'Surya Emas Contoh',
    satuan: 'liter',
    isiKemasan: 'Botol tutup ulir 1 liter',
    minimalOrder: 2,
    stok: 'tersedia',
    sisaStok: 75,
    hargaEceran: 18500,
    tierHarga: [
      { minQty: 2, harga: 18500, label: 'Minimal' },
      { minQty: 12, harga: 17500, label: 'Grosir' },
      { minQty: 24, harga: 16800, label: 'Partai' },
    ],
    gambar: minyakImg,
    deskripsi:
      'Kemasan botol praktis 1 liter, mudah dituang dan cocok untuk pembeli eceran di warung sembako maupun dapur rumah.',
    unggulan: false,
  },
];

export const DAFTAR_PROMO: Promo[] = [
  {
    id: 'promo-mi-dus',
    judul: 'Beli 10 Dus Mi Instan, Hemat Rp100.000',
    subjudul: 'Harga otomatis turun ke Rp108.000 per dus saat jumlah mencapai 10.',
    label: 'Promo contoh',
    warna: 'hijau',
    targetProdukId: 'mi-instan-dus',
    gambar: miInstanImg,
  },
  {
    id: 'promo-beras-partai',
    judul: 'Stok Beras Karung 25 kg Lebih Irit',
    subjudul: 'Ambil mulai 5 karung langsung dapat potongan Rp10.000 per karung.',
    label: 'Promo contoh',
    warna: 'oranye',
    targetProdukId: 'beras-pulen-25kg',
    gambar: berasImg,
  },
  {
    id: 'promo-gratis-ongkir',
    judul: 'Gratis Ongkir Belanja di Atas Rp500.000',
    subjudul: 'Berlaku untuk pengantaran area dalam kota sesuai jadwal kurir toko.',
    label: 'Info contoh',
    warna: 'gelap',
    targetKategoriId: 'semua',
    gambar: gudangImg,
  },
];

export const KEUNTUNGAN_GROSIR: KeuntunganGrosir[] = [
  {
    nomor: '01',
    judul: 'Harga grosir turun otomatis',
    deskripsi:
      'Tidak perlu repot tawar-menawar. Setiap kali jumlah barang bertambah ke batas 5 atau 10 satuan, harga di keranjang langsung menyesuaikan ke harga grosir yang lebih hemat.',
    poin: 'Transparan per dus, karung, kg, dan liter',
  },
  {
    nomor: '02',
    judul: 'Stok gudang terjaga & rapi',
    deskripsi:
      'Barang pokok diputar rutin setiap minggu dari gudang kering agar beras tetap wangi, minyak jernih, dan tanggal kedaluwarsa panjang untuk dijual kembali.',
    poin: 'Label status stok jelas di setiap kartu',
  },
  {
    nomor: '03',
    judul: 'Pilih diantar atau ambil sendiri',
    deskripsi:
      'Pemilik warung bisa memilih pengiriman kurir toko sampai depan pintu atau datang mengambil langsung di gudang tanpa antre lama karena barang sudah disiapkan.',
    poin: 'Gratis ongkir mulai belanja Rp500.000',
  },
  {
    nomor: '04',
    judul: 'Pesan cepat lewat WhatsApp',
    deskripsi:
      'Daftar belanja, harga bertingkat, pilihan pengiriman, dan total akhir otomatis tersusun rapi menjadi pesan WhatsApp yang tinggal dikirim ke admin toko.',
    poin: 'Tanpa perlu buat akun atau login rumit',
  },
];

export const LANGKAH_PESAN: LangkahPesan[] = [
  {
    nomor: '01',
    judul: 'Pilih barang dan jumlah',
    deskripsi:
      'Cari beras, minyak goreng, gula, telur, atau mi instan lewat kolom pencarian dan filter kategori. Ketuk produk untuk melihat tabel harga grosir.',
    catatan: 'Cek minimal order dan status stok di kartu produk.',
  },
  {
    nomor: '02',
    judul: 'Cek harga grosir otomatis',
    deskripsi:
      'Saat jumlah dinaikkan di halaman detail atau keranjang, sistem otomatis menghitung potongan harga bertingkat dan menampilkan total penghematan Anda.',
    catatan: 'Geser ke kiri pada item keranjang jika ingin menghapus.',
  },
  {
    nomor: '03',
    judul: 'Pilih diantar atau diambil',
    deskripsi:
      'Tentukan pengiriman kurir toko ke alamat Anda atau ambil langsung di gudang. Isi nama serta catatan singkat bila perlu.',
    catatan: 'Ongkos kirim dihitung otomatis sesuai total belanja.',
  },
  {
    nomor: '04',
    judul: 'Kirim pesanan via WhatsApp',
    deskripsi:
      'Tekan tombol Pesan via WhatsApp. Pesan sudah berisi daftar barang lengkap dan total rupiah, tinggal tekan kirim untuk konfirmasi pembayaran.',
    catatan: 'Riwayat pesanan juga tersimpan sementara di perangkat ini.',
  },
];

export const MEREK_CONTOH = [
  'Cap Padi Contoh',
  'Surya Emas Contoh',
  'Tebu Manis Contoh',
  'Rasa Nusantara Contoh',
  'Gandum Harum Contoh',
  'Sangrai Pagi Contoh',
  'Bersih Wangi Contoh',
  'Farm Lokal Contoh',
];

export const ULASAN_CONTOH: UlasanContoh[] = [
  {
    id: 'u1',
    nama: 'Ibu Siti (contoh)',
    usaha: 'Warung Sembako Mawar',
    isi: 'Enak sekali karena harga 5 dus dan 10 dus langsung kelihatan tanpa harus tanya satu per satu.',
  },
  {
    id: 'u2',
    nama: 'Pak Hendra (contoh)',
    usaha: 'Warung Makan Sederhana',
    isi: 'Pesan beras karung dan minyak goreng lewat HP cepat, daftar belanjanya rapi saat masuk WhatsApp.',
  },
  {
    id: 'u3',
    nama: 'Bu Rina (contoh)',
    usaha: 'Pelanggan Rumah Tangga',
    isi: 'Sering ambil sendiri di toko biar hemat ongkir. Barang sudah disiapkan waktu sampai di gudang.',
  },
  {
    id: 'u4',
    nama: 'Pak Dedi (contoh)',
    usaha: 'Toko Kelontong Berkah',
    isi: 'Tampilannya sederhana dan tombolnya besar, mudah dipakai meski sambil menjaga kasir toko.',
  },
  {
    id: 'u5',
    nama: 'Mbak Dewi (contoh)',
    usaha: 'Usaha Kue Rumahan',
    isi: 'Stok gula, tepung, dan telur langsung terinfo jelas. Membantu merencanakan belanja mingguan.',
  },
];

export const PESANAN_CONTOH: Pesanan[] = [
  {
    id: 'GC-2026-0142',
    tanggal: '30 Desember 2026, 09.15',
    status: 'Dalam pengiriman',
    metode: 'antar',
    namaPemesan: 'Warung Mawar (contoh)',
    noHp: '0812-0000-1111',
    alamat: 'Jl. Melati No. 7 (contoh)',
    catatan: 'Tolong turunkan di samping pintu pagar',
    items: [
      {
        produkId: 'beras-pulen-25kg',
        nama: 'Beras Pulen Medium',
        satuan: 'karung',
        qty: 5,
        hargaSatuan: 315000,
        subtotal: 1575000,
      },
      {
        produkId: 'mi-instan-dus',
        nama: 'Mi Instan Goreng & Kuah Campur',
        satuan: 'dus',
        qty: 2,
        hargaSatuan: 118000,
        subtotal: 236000,
      },
    ],
    subtotal: 1811000,
    hematGrosir: 50000,
    ongkir: 0,
    total: 1811000,
    contoh: true,
  },
  {
    id: 'GC-2026-0138',
    tanggal: '28 Desember 2026, 14.40',
    status: 'Selesai',
    metode: 'ambil',
    namaPemesan: 'Bu Rina (contoh)',
    noHp: '0813-0000-2222',
    alamat: 'Ambil di toko',
    catatan: 'Ambil sore sekitar jam 16.00',
    items: [
      {
        produkId: 'minyak-goreng-dus',
        nama: 'Minyak Goreng Sawit Jernih',
        satuan: 'dus',
        qty: 1,
        hargaSatuan: 216000,
        subtotal: 216000,
      },
      {
        produkId: 'gula-pasir-kg',
        nama: 'Gula Pasir Putih Kristal',
        satuan: 'kg',
        qty: 10,
        hargaSatuan: 16800,
        subtotal: 168000,
      },
    ],
    subtotal: 384000,
    hematGrosir: 7000,
    ongkir: 0,
    total: 384000,
    contoh: true,
  },
];

export const DAFTAR_FAQ: FaqItem[] = [
  {
    id: 'faq1',
    tanya: 'Bagaimana cara mendapatkan harga grosir?',
    jawab:
      'Harga grosir aktif secara otomatis begitu jumlah barang memenuhi batas pada tabel harga bertingkat (misalnya 5 dus atau 10 karung). Anda tidak perlu memasukkan kode promo.',
  },
  {
    id: 'faq2',
    tanya: 'Apakah website ini memotong saldo atau pembayaran otomatis?',
    jawab:
      'Tidak. Website ini mengirim daftar belanja ke WhatsApp admin toko. Konfirmasi stok akhir, transfer bank, atau bayar di tempat dilakukan setelah pesan dibalas admin.',
  },
  {
    id: 'faq3',
    tanya: 'Apakah bisa ambil sendiri di gudang?',
    jawab:
      'Bisa. Saat di halaman Keranjang, pilih opsi "Ambil di Toko". Biaya pengiriman otomatis menjadi Rp0 dan barang disiapkan setelah konfirmasi via WhatsApp.',
  },
  {
    id: 'faq4',
    tanya: 'Apakah harga dan stok di website ini sudah final?',
    jawab:
      'Semua angka di versi awal ini masih data contoh. Untuk mengganti dengan data asli toko Anda, cukup ubah isi file src/pengaturan.ts dan src/dataContoh.ts.',
  },
];
