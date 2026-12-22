/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `waktu` datetime DEFAULT CURRENT_TIMESTAMP,
  `pelaku` varchar(100) DEFAULT NULL,
  `aksi` varchar(10) DEFAULT NULL,
  `id_pelanggan` int DEFAULT NULL,
  `kota_lama` varchar(60) DEFAULT NULL,
  `kota_baru` varchar(60) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `barang` (
  `id_barang` int NOT NULL AUTO_INCREMENT,
  `id_kategori` int NOT NULL,
  `kode` varchar(20) NOT NULL,
  `nama` varchar(150) NOT NULL,
  `harga_per_hari` decimal(12,2) NOT NULL,
  `stok_total` int NOT NULL,
  `stok_tersedia` int NOT NULL,
  PRIMARY KEY (`id_barang`),
  UNIQUE KEY `kode` (`kode`),
  KEY `fk_barang_kategori` (`id_kategori`),
  CONSTRAINT `fk_barang_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`),
  CONSTRAINT `chk_barang_harga` CHECK ((`harga_per_hari` > 0)),
  CONSTRAINT `chk_barang_stok` CHECK (((`stok_tersedia` >= 0) and (`stok_tersedia` <= `stok_total`)))
) ENGINE=InnoDB AUTO_INCREMENT=3001 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `kategori` (
  `id_kategori` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(80) NOT NULL,
  PRIMARY KEY (`id_kategori`),
  UNIQUE KEY `nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pelanggan` (
  `id_pelanggan` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `no_hp_enc` varbinary(255) DEFAULT NULL,
  `kota` varchar(60) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pelanggan`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5004 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = latin1 */ ;
/*!50003 SET character_set_results = latin1 */ ;
/*!50003 SET collation_connection  = latin1_swedish_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_pelanggan_update` AFTER UPDATE ON `pelanggan` FOR EACH ROW INSERT INTO audit_log (pelaku, aksi, id_pelanggan, kota_lama, kota_baru)
  VALUES (USER(), 'UPDATE', OLD.id_pelanggan, OLD.kota, NEW.kota) */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pembayaran` (
  `id_pembayaran` int NOT NULL AUTO_INCREMENT,
  `id_penyewaan` int NOT NULL,
  `tgl_bayar` datetime NOT NULL,
  `metode` enum('tunai','transfer','qris') NOT NULL,
  `jumlah` decimal(14,2) NOT NULL,
  PRIMARY KEY (`id_pembayaran`),
  KEY `fk_bayar_sewa` (`id_penyewaan`),
  CONSTRAINT `fk_bayar_sewa` FOREIGN KEY (`id_penyewaan`) REFERENCES `penyewaan` (`id_penyewaan`),
  CONSTRAINT `chk_bayar_jumlah` CHECK ((`jumlah` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=957527 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pengguna` (
  `id_pengguna` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `role` enum('admin','operator','pelanggan') NOT NULL,
  `id_pelanggan` int DEFAULT NULL,
  PRIMARY KEY (`id_pengguna`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `id_pelanggan` (`id_pelanggan`),
  CONSTRAINT `fk_pengguna_pelanggan` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`)
) ENGINE=InnoDB AUTO_INCREMENT=1005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `penyewaan` (
  `id_penyewaan` int NOT NULL AUTO_INCREMENT,
  `id_pelanggan` int NOT NULL,
  `id_barang` int NOT NULL,
  `tgl_sewa` datetime NOT NULL,
  `durasi_hari` int NOT NULL,
  `tgl_kembali_rencana` datetime NOT NULL,
  `tgl_kembali_aktual` datetime DEFAULT NULL,
  `status` enum('berjalan','selesai','batal') NOT NULL DEFAULT 'berjalan',
  `total_biaya` decimal(14,2) NOT NULL,
  `denda` decimal(14,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id_penyewaan`),
  KEY `fk_sewa_pelanggan` (`id_pelanggan`),
  KEY `fk_sewa_barang` (`id_barang`),
  KEY `idx_sewa_barang_status` (`id_barang`,`status`),
  CONSTRAINT `fk_sewa_barang` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`),
  CONSTRAINT `fk_sewa_pelanggan` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`),
  CONSTRAINT `chk_sewa_biaya` CHECK (((`total_biaya` >= 0) and (`denda` >= 0))),
  CONSTRAINT `chk_sewa_durasi` CHECK ((`durasi_hari` between 1 and 30))
) ENGINE=InnoDB AUTO_INCREMENT=1007725 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
