# Sistem Penyewaan Alat

Tugas Besar Sistem Basis Data. Aplikasi web penyewaan alat (kamera, tenda, proyektor, dan lainnya) dengan MySQL 8.0, Flask, dan Docker. Tabel `penyewaan` berisi 1.000.000 baris.

## Anggota
- (isi nama dan NIM anggota kelompok)

## Teknologi
- MySQL 8.0 (Docker), Adminer
- Python 3.12, Flask, Gunicorn, bcrypt
- Faker (generator data)

## Struktur folder
- `docker-compose.yml` : layanan mysql, adminer, backend, generator
- `mysql/init/` : schema.sql dan user.sh (dijalankan otomatis saat pertama kali)
- `backend/` : aplikasi Flask
- `scripts/generator/` : skrip pembuat data 1 juta baris
- `scripts/backup/` : skrip backup (Tahap 5)
- `jmeter/` : rencana uji dan hasil (Tahap 4)
- `docs/` : ERD, screenshot, laporan

## Menjalankan dari nol
1. Install Docker Desktop (WSL 2) dan Git.
2. Buat file `.env` di folder utama:

```
MYSQL_ROOT_PASSWORD=isi_password_root
MYSQL_DATABASE=sbd_app
APP_DB_PASSWORD=isi_password_aplikasi
SECRET_KEY=isi_teks_acak_panjang
PHONE_KEY=isi_kunci_enkripsi
```

3. Jalankan database dan aplikasi:

```
docker compose up -d --build
```

4. Tunggu sampai log menampilkan `ready for connections`:

```
docker compose logs mysql --tail 15
```

5. Isi data 1 juta baris (beberapa menit sampai belasan menit):

```
docker compose run --rm generator
```

6. Buka aplikasi di http://localhost:5000 dan Adminer di http://localhost:8080.

## Akun uji
| Username | Password | Role |
|---|---|---|
| admin | admin123 | admin |
| operator | operator123 | operator |
| pelanggan1 sampai pelanggan1000 | pelanggan123 | pelanggan |

## Fitur
- Login dengan 3 role (admin, operator, pelanggan)
- CRUD barang dan pelanggan (pencarian dan paginasi)
- Sewa barang (transaksi 3 tabel: penyewaan, pembayaran, stok barang)
- Pengembalian barang dan perhitungan denda
- Riwayat sewa (filter tanggal, status, pelanggan, paginasi)
- Dashboard laporan: pendapatan per bulan dan 10 barang terlaris

## Hak akses
| Menu | admin | operator | pelanggan |
|---|---|---|---|
| Dashboard (laporan) | ya | ya | hanya ringkasan |
| Barang, Sewa, Kembali, Pelanggan | ya | ya | tidak |
| Riwayat | semua data | semua data | hanya milik sendiri |

## Reset database
Perintah ini menghapus seluruh data:

```
docker compose down -v
docker compose up -d --build
```