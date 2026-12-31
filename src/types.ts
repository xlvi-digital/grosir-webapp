export type HalamanId = 'beranda' | 'produk' | 'keranjang' | 'pesanan' | 'kontak';

export type StatusStok = 'tersedia' | 'menipis' | 'habis';

export type MetodePengiriman = 'antar' | 'ambil';

export type StatusPesanan =
  | 'Menunggu konfirmasi'
  | 'Sedang disiapkan'
  | 'Dalam pengiriman'
  | 'Siap diambil'
  | 'Selesai';

export interface HargaTier {
  /** Jumlah minimal untuk mendapat harga ini */
  minQty: number;
  /** Harga per 1 satuan (dalam Rupiah) */
  harga: number;
  /** Label singkat opsional, contoh: "Eceran", "Grosir", "Partai" */
  label: string;
}

export interface Kategori {
  id: string;
  nama: string;
  ringkas: string;
  gambar: string;
}

export interface Produk {
  id: string;
  nama: string;
  kategoriId: string;
  merek: string;
  satuan: string; // contoh: "karung", "dus", "kg", "liter", "tray"
  isiKemasan: string; // contoh: "Isi 25 kg", "Isi 12 botol × 1 liter"
  minimalOrder: number;
  stok: StatusStok;
  sisaStok: number;
  hargaEceran: number;
  tierHarga: HargaTier[];
  gambar: string;
  deskripsi: string;
  unggulan?: boolean;
}

export interface Promo {
  id: string;
  judul: string;
  subjudul: string;
  label: string;
  warna: 'hijau' | 'oranye' | 'gelap';
  targetKategoriId?: string;
  targetProdukId?: string;
  gambar: string;
}

export interface KeuntunganGrosir {
  nomor: string;
  judul: string;
  deskripsi: string;
  poin: string;
}

export interface LangkahPesan {
  nomor: string;
  judul: string;
  deskripsi: string;
  catatan: string;
}

export interface UlasanContoh {
  id: string;
  nama: string;
  usaha: string;
  isi: string;
}

export interface FaqItem {
  id: string;
  tanya: string;
  jawab: string;
}

export interface ItemKeranjang {
  produkId: string;
  qty: number;
}

export interface RiwayatItem {
  produkId: string;
  nama: string;
  satuan: string;
  qty: number;
  hargaSatuan: number;
  subtotal: number;
}

export interface Pesanan {
  id: string;
  tanggal: string;
  status: StatusPesanan;
  metode: MetodePengiriman;
  namaPemesan: string;
  noHp: string;
  alamat: string;
  catatan: string;
  items: RiwayatItem[];
  subtotal: number;
  hematGrosir: number;
  ongkir: number;
  total: number;
  contoh?: boolean;
}
