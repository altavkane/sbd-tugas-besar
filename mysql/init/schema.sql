CREATE TABLE kategori (
  id_kategori INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE barang (
  id_barang INT AUTO_INCREMENT PRIMARY KEY,
  id_kategori INT NOT NULL,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(150) NOT NULL,
  harga_per_hari DECIMAL(12,2) NOT NULL,
  stok_total INT NOT NULL,
  stok_tersedia INT NOT NULL,
  CONSTRAINT chk_barang_harga CHECK (harga_per_hari > 0),
  CONSTRAINT chk_barang_stok CHECK (stok_tersedia >= 0 AND stok_tersedia <= stok_total),
  CONSTRAINT fk_barang_kategori FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori)
) ENGINE=InnoDB;

CREATE TABLE pelanggan (
  id_pelanggan INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  no_hp_enc VARBINARY(255) NULL,
  kota VARCHAR(60) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE pengguna (
  id_pengguna INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('admin','operator','pelanggan') NOT NULL,
  id_pelanggan INT NULL UNIQUE,
  CONSTRAINT fk_pengguna_pelanggan FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan)
) ENGINE=InnoDB;

CREATE TABLE penyewaan (
  id_penyewaan INT AUTO_INCREMENT PRIMARY KEY,
  id_pelanggan INT NOT NULL,
  id_barang INT NOT NULL,
  tgl_sewa DATETIME NOT NULL,
  durasi_hari INT NOT NULL,
  tgl_kembali_rencana DATETIME NOT NULL,
  tgl_kembali_aktual DATETIME NULL,
  status ENUM('berjalan','selesai','batal') NOT NULL DEFAULT 'berjalan',
  total_biaya DECIMAL(14,2) NOT NULL,
  denda DECIMAL(14,2) NOT NULL DEFAULT 0,
  CONSTRAINT chk_sewa_durasi CHECK (durasi_hari BETWEEN 1 AND 30),
  CONSTRAINT chk_sewa_biaya CHECK (total_biaya >= 0 AND denda >= 0),
  CONSTRAINT fk_sewa_pelanggan FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan),
  CONSTRAINT fk_sewa_barang FOREIGN KEY (id_barang) REFERENCES barang(id_barang)
) ENGINE=InnoDB;

CREATE TABLE pembayaran (
  id_pembayaran INT AUTO_INCREMENT PRIMARY KEY,
  id_penyewaan INT NOT NULL,
  tgl_bayar DATETIME NOT NULL,
  metode ENUM('tunai','transfer','qris') NOT NULL,
  jumlah DECIMAL(14,2) NOT NULL,
  CONSTRAINT chk_bayar_jumlah CHECK (jumlah > 0),
  CONSTRAINT fk_bayar_sewa FOREIGN KEY (id_penyewaan) REFERENCES penyewaan(id_penyewaan)
) ENGINE=InnoDB;