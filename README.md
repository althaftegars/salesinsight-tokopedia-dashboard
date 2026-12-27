# SalesInsight Indonesia | Analisis Produk Tokopedia

Althaf Tegar Sofyan · [ISI NIM] · S1 Informatika, Telkom University · Visualisasi Data

Repository [ISI URL GITHUB] · Demo [ISI URL VERCEL]

![Ringkasan](screenshots/index.png)

## Mulai di VS Code

1. Ekstrak seluruh ZIP ke folder baru. Pilih File → Open Folder dan buka folder tokopedia yang langsung berisi index.html.
2. Pasang ekstensi Live Server dari Ritwick Dey melalui Ctrl+Shift+X. Klik kanan index.html → Open with Live Server. Jika VS Code menampilkan Restricted Mode, periksa isi folder sebelum memercayainya.
3. Bila sudah memiliki Python, alternatifnya jalankan perintah berikut di terminal folder proyek lalu buka http://localhost:8000. Tekan Ctrl+C untuk berhenti.

```sh
python -m http.server 8000
```

Jangan membuka berkas lewat file:// karena Fetch API memerlukan HTTP. Jika halaman gagal dimuat, tekan F12 → Network, pastikan data/produk.json dan assets/chart.js berhasil dimuat. Tidak perlu npm atau basis data.

## Tujuan dan menu

Bagaimana perbedaan unit terjual dan harga antar kategori? Di mana lokasi toko dengan penjualan tertinggi? Bagaimana perubahan jumlah ulasan dan distribusi bintang? Halaman terpisah menggunakan HTML5, CSS, JavaScript dan Chart.js.

| Halaman | Fungsi |
|---|---|
| [Ringkasan](screenshots/index.png) · index.html | KPI, garis jumlah ulasan per bulan, pie produk menurut status toko, batang kategori dan lokasi. |
| [Produk](screenshots/produk.png) · produk.html | Peringkat kategori menurut unit terjual dan tabel median harga. Klik nama kategori untuk melihat produknya. |
| [Ulasan](screenshots/ulasan.png) · ulasan.html | Tren bulanan, rata-rata bintang, pie distribusi rating dan kontribusi bulan pada tahun terpilih. |
| [Wilayah](screenshots/wilayah.png) · wilayah.html | Sepuluh lokasi toko dengan unit terjual terbanyak dan tabel semua lokasi. |
| [Katalog](screenshots/katalog.png) · katalog.html | Pencarian nama atau ID, pengurutan, pagination dan ekspor produk. |
| [Sumber data](screenshots/sumber.png) · sumber.html | Cakupan, pengolahan dan batas penggunaan. |

Filter kategori, lokasi dan status toko tersimpan di sessionStorage selama tab aktif. Tahun hanya memengaruhi metrik ulasan terkait. Mode gelap tersimpan di localStorage. Reset mengembalikan filter dan tahun 2025. Tampilan [ponsel](screenshots/mobile.png) memakai menu lipat.

CSV untuk Excel menggunakan UTF-8 BOM, petunjuk sep=; dan pemisah titik koma. Bila aplikasi lain menampilkan sep=; sebagai data, lewati baris pertama dan gunakan pemisah titik koma. Pilih tipe teks untuk ID produk panjang saat mengimpor di Excel. Ekspor mencakup semua produk hasil filter dan pencarian, bukan hanya halaman tabel aktif.

## Sumber dan pengolahan

[Tokopedia Product and Review Dataset oleh musabiam](https://www.kaggle.com/datasets/musabiam/tokopedia-product-and-review-dataset) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Data turunan ini untuk pendidikan dan penggunaan nonkomersial. Pertahankan atribusi dan nyatakan perubahan. Dashboard independen, tidak berafiliasi dengan Tokopedia.

Setelah mengunduh ZIP dari Kaggle, jalankan dari folder proyek bila ingin memperbarui JSON. Skrip menggunakan pustaka standar Python 3.

```sh
python olah.py "lokasi/arsip-kaggle.zip"
```

olah.py membaca tokopedia_products_with_review.csv. Dari 5.553 baris, sebanyak 143 kemunculan ID berulang disisihkan dengan mempertahankan baris pertama. Kategori utama diambil sebelum karakter | dan nama lokasi diringkas. Waktu ulasan dikonversi ke WIB dan dipasangkan dengan bintang sesuai indeks. File yang diterbitkan tidak memuat teks ulasan, nama pembeli atau respons penjual.

| Kolom JSON | Definisi |
|---|---|
| id, name, cat | ID unik, nama dan kelompok kategori produk |
| shop, city, official | ID toko, lokasi toko dan penanda Official Store |
| price | Harga rupiah saat pengambilan data |
| sold | Jumlah terjual kumulatif, null bila tidak tersedia |
| history | Pasangan bulan YYYY-MM dan lima hitungan bintang dari 1 sampai 5 |

app.js mengelola navigasi, filter, agregasi, grafik, katalog dan ekspor. style.css mengatur tampilan serta responsivitas. assets berisi Chart.js, Lucide, Inter beserta lisensi. screenshots berisi tangkapan browser lokal.

## Interpretasi dan pengecekan

- Sampel mencakup 5.410 produk dan 1.316 toko unik. Nilai terjual tersedia untuk 4.612 produk dengan total 36.414.738 unit. Sisanya 798 produk tetap dihitung dalam katalog dan median harga. Kelompok tanpa angka terjual ditandai —.
- Kontribusi kelompok = jumlah unit yang tercatat pada kelompok dibagi total unit yang tercatat setelah filter. Median memakai nilai tengah dari harga terurut, atau rata-rata dua nilai tengah. Toko yang sama bisa muncul di beberapa kategori.
- Office Stationery mencatat 6.330.173 unit dan Jakarta Barat 7.964.839 unit. Keduanya memimpin dalam sampel tanpa filter. Cakupan produk berbeda antar kelompok sehingga angka ini tidak menunjukkan pangsa pasar Indonesia.
- Ada 1.228.885 catatan ulasan dari Maret 2015 hingga November 2025. September 2025 mencatat 51.185 ulasan. Rata-rata bintang menggunakan jumlah setiap bintang sebagai bobot. Bulan pertama dan terakhir mungkin parsial.
- Data ini tidak memiliki riwayat transaksi per pesanan, pembayaran atau alamat pembeli. Harga saat pengambilan data tidak cukup untuk menghitung omzet aktual. Waktu ulasan tidak menunjukkan waktu pembelian.

## Publikasi dan checklist

1. Buat repository GitHub kosong bernama salesinsight-tokopedia. Unggah isi folder tokopedia melalui Add file → Upload files. Pastikan index.html, README.md, assets dan data berada di akar repository. Commit perubahan.
2. Di Vercel pilih Add New → Project dan impor repository tersebut. Gunakan preset Other, Root Directory ./, Build Command kosong dan Output Directory default. Klik Deploy.
3. Setelah Ready, buka domain produksi di jendela privat. Cek navigasi seluruh halaman dan ekspor lewat ponsel. Isi NIM dan kedua URL di README lalu commit kembali.
4. Kumpulkan tautan GitHub, URL produksi dan tangkapan layar yang diminta dosen.

Pengujian lokal menggunakan Chromium headless pada 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 dan 360×800. Periksa ringkasan terhadap angka di atas. Klik Produk → Kecantikan → nama kategori untuk memeriksa filter katalog. Uji pencarian Ambalan, unduh CSV, ganti tema dan pilih tahun 2024 pada Ulasan setelah reset. Publikasi dan pemeriksaan ponsel fisik belum dilakukan.
