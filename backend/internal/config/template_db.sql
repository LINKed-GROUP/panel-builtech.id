SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE TABLE `accounts` (
  `id` int(11) NOT NULL,
  `category` int(11) DEFAULT NULL,
  `code` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `beginning_balance` double DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `level` int(11) DEFAULT NULL,
  `head` int(11) DEFAULT NULL,
  `journal` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `accounts` (`id`, `category`, `code`, `name`, `beginning_balance`, `created_at`, `updated_at`, `status`, `level`, `head`, `journal`) VALUES
(119, 186, '6080102', 'Penyusutan Mesin dan Peralatan', 0, '2024-01-22 13:48:53', '2026-06-17 11:45:52', 'active', 1, 0, 1),
(120, 186, '6080101', 'Penyusutan Bangunan', 0, '2024-01-22 16:26:34', '2026-06-17 11:44:38', 'active', 2, 0, 1),
(2390, 116, '1010101', 'Kas', 0, '2024-10-10 14:39:56', '2026-06-15 15:41:35', 'inactive', 0, 0, 1),
(2391, 159, '1010102', 'Ayat Silang', 0, '2024-10-10 14:40:23', '2026-06-15 15:43:31', 'inactive', 0, 0, 1),
(2392, 116, '1010198', 'Kas Kecil Internal', 0, '2024-10-10 14:40:23', '2026-06-15 15:44:31', 'active', 0, 0, 1),
(2393, 116, '1010201', 'Bank BCA 5000755313', 0, '2024-10-10 14:40:23', '2026-06-15 16:39:15', 'active', 0, 0, 1),
(2394, 116, '1010202', 'Bank BRI 020601012403305', 0, '2024-10-10 14:40:23', '2026-06-15 16:39:49', 'active', 0, 0, 1),
(2395, 116, '1010203', 'Bank DKI 12208032197', 0, '2024-10-10 14:40:23', '2026-06-15 16:40:21', 'active', 0, 0, 1),
(2396, 116, '1010204', 'Bank BRI 020601012403305 - BRI Pinjaman', 0, '2024-10-10 14:40:23', '2026-06-15 16:40:46', 'active', 0, 0, 1),
(2397, 117, '1.02.07.00', 'Bank BCA 8855', 0, '2024-10-10 14:40:23', NULL, 'inactive', 0, 0, 1),
(2398, 117, '1.02.08.00', 'Bank BNI', 0, '2024-10-10 14:40:23', NULL, 'inactive', 0, 0, 1),
(2399, 117, '1.02.09.00', 'Bank BRI Kota', 0, '2024-10-10 14:40:23', NULL, 'inactive', 0, 0, 1),
(2400, 117, '1.02.10.00', 'Bank BCA 8863', 0, '2024-10-10 14:40:23', NULL, 'inactive', 0, 0, 1),
(2401, 118, '1.03.01.00', 'Deposito Bank BRI', 0, '2024-10-10 14:40:54', NULL, 'inactive', 0, 0, 1),
(2402, 118, '1.03.02.00', 'Deposito Bank OCBC', 0, '2024-10-10 14:40:54', NULL, 'inactive', 0, 0, 1),
(2403, 118, '1.03.03.00', 'Deposito SCB', 0, '2024-10-10 14:40:54', NULL, 'inactive', 0, 0, 1),
(2404, 119, '1010301', 'Piutang Usaha', 0, '2024-10-10 14:41:23', '2026-06-15 16:47:09', 'active', 0, 0, 1),
(2405, 119, '1010302', 'Piutang Proyek', 0, '2024-10-10 14:41:23', '2026-06-15 16:47:40', 'active', 0, 0, 1),
(2406, 120, '1010401', 'Piutang Pemegang Saham', 0, '2024-10-10 14:41:53', '2026-06-15 16:50:42', 'active', 0, 0, 1),
(2407, 120, '1010407', 'Piutang lain - lain', 0, '2024-10-10 14:41:53', '2026-06-15 16:51:11', 'active', 0, 0, 1),
(2408, 120, '1010402', 'Piutang Direksi', 0, '2024-10-10 14:41:53', '2026-06-15 16:51:54', 'active', 0, 0, 1),
(2409, 121, '1010501', 'Persediaan Bahan Proyek', 0, '2024-10-10 14:42:34', '2026-06-15 16:59:16', 'active', 0, 0, 1),
(2410, 121, '1010504', 'Persediaan Barang Jadi', 0, '2024-10-10 14:42:34', '2026-06-15 17:00:36', 'active', 0, 0, 1),
(2411, 121, '1010507', 'Barang Dalam Proses', 0, '2024-10-10 14:42:34', '2026-06-24 09:57:21', 'active', 0, 0, 1),
(2412, 121, '1010502', 'Persediaan Bahan Umum', 0, '2024-10-10 14:42:34', '2026-06-15 17:02:13', 'active', 0, 0, 1),
(2413, 122, '1.07.01.00', 'Uang Muka Pembelian Barang Produksi', 0, '2024-10-10 15:00:46', NULL, 'inactive', 0, 0, 1),
(2414, 122, '1.07.02.00', 'Uang Muka Pembelian Mesin', 0, '2024-10-10 15:00:46', NULL, 'inactive', 0, 0, 1),
(2415, 123, '1010601', 'Prepaid Rent', 0, '2024-10-10 15:01:24', '2026-06-15 17:07:48', 'active', 0, 0, 1),
(2416, 123, '1010602', 'Sewa Kantor/Bangunan', 0, '2024-10-10 15:01:24', '2026-06-15 17:08:14', 'active', 0, 0, 1),
(2417, 124, '1010706', 'PPN Masukan', 0, '2024-10-10 15:02:00', '2026-06-23 14:32:01', 'active', 0, 0, 1),
(2418, 124, '1010703', 'Pajak Dibayar Dimuka - PPh 22', 0, '2024-10-10 15:02:00', '2026-06-15 17:14:25', 'active', 0, 0, 1),
(2419, 124, '1010701', 'Pajak Dibayar Dimuka - PPh 25', 0, '2024-10-10 15:02:00', '2026-06-15 17:14:48', 'active', 0, 0, 1),
(2420, 125, '1020101', 'Nilai Perolehan Tanah', 0, '2024-10-10 15:46:56', '2026-06-15 17:25:43', 'active', 0, 0, 1),
(2421, 125, '1.40.02.00', 'Kendaraan', 0, '2024-10-10 15:46:56', NULL, 'inactive', 0, 0, 1),
(2422, 125, '1.40.03.00', 'Peralatan & Furniture Kantor', 0, '2024-10-10 15:46:56', NULL, 'inactive', 0, 0, 1),
(2423, 125, '1.40.04.00', 'Peralatan Laboratorium', 0, '2024-10-10 15:46:56', '2025-06-20 09:42:27', 'inactive', 0, 0, 0),
(2424, 125, '1.40.05.00', 'Peralatan Gudang & Workshop', 0, '2024-10-10 15:46:56', '2025-07-10 11:28:17', 'inactive', 0, 0, 1),
(2425, 125, '1.40.06.00', 'Mesin - mesin Pabrik', 0, '2024-10-10 15:46:56', NULL, 'inactive', 0, 0, 1),
(2426, 125, '1.40.07.00', 'Instalasi', 0, '2024-10-10 15:46:56', NULL, 'inactive', 0, 0, 1),
(2427, 127, '1020301', 'Nilai perolehan mesin dan peralatan', 0, '2024-10-10 15:47:29', '2026-06-17 09:24:12', 'active', 0, 0, 1),
(2428, 162, '1020401', 'Nilai perolehan furniture', 0, '2024-10-10 15:47:29', '2026-06-17 09:25:48', 'active', 0, 0, 1),
(2429, 162, '1020402', 'Akumulasi Depresiasi furniture', 0, '2024-10-10 15:47:29', '2026-06-17 09:26:23', 'active', 0, 0, 1),
(2430, 127, '1.42.04.00', 'Akumulasi penyusutan Peralatan Laboratorium', 0, '2024-10-10 15:47:29', NULL, 'inactive', 0, 0, 1),
(2431, 127, '1020302', 'Akumulasi Depresiasi mesin dan peralatan', 0, '2024-10-10 15:47:29', '2026-06-17 09:24:52', 'active', 0, 0, 1),
(2432, 163, '1020501', 'Nilai perolehan inventaris kantor', 0, '2024-10-10 15:47:29', '2026-06-17 09:27:33', 'active', 0, 0, 1),
(2433, 163, '1020502', 'Akumulasi Depresiasi inventaris kantor', 0, '2024-10-10 15:47:29', '2026-06-17 09:28:02', 'active', 0, 0, 1),
(2434, 164, '1020601', 'Nilai perolehan komputer', 0, '2024-10-10 15:47:29', '2026-06-17 09:29:40', 'active', 0, 0, 1),
(2435, 164, '1020602', 'Akumulasi Depresiasi komputer', 0, '2024-10-10 16:01:00', '2026-06-17 09:30:16', 'active', 0, 0, 1),
(2436, 169, '1020902', 'Akumulasi Amortisasi Sistem-Sistem', 0, '2024-10-10 16:01:00', '2026-06-17 09:33:03', 'active', 0, 0, 1),
(2437, 168, '1020701', 'Nilai Perolehan Kendaraan', 0, '2024-10-10 16:01:31', '2026-06-17 09:30:48', 'active', 0, 0, 1),
(2438, 168, '1020702', 'Akumulasi Depresiasi Kendaraan', 0, '2024-10-10 16:01:31', '2026-06-17 09:31:13', 'active', 0, 0, 1),
(2439, 128, '1020801', 'Aktiva Lain-lain', 0, '2024-10-10 16:01:31', '2026-06-17 09:31:43', 'active', 0, 0, 1),
(2440, 170, '1021001', 'Nilai Sewa Jangka Panjang', 0, '2024-10-10 16:01:31', '2026-06-17 09:33:34', 'active', 0, 0, 1),
(2441, 131, '2010104', 'Hutang Realisasi', 0, '2024-10-10 16:08:23', '2026-06-17 09:43:20', 'active', 0, 0, 1),
(2442, 131, '2.01.02.00', 'Hutang Dagang Bahan Pembantu', 0, '2024-10-10 16:08:23', NULL, 'inactive', 0, 0, 1),
(2443, 131, '2.01.03.00', 'Hutang Dagang Perlengkapan Produksi', 0, '2024-10-10 16:08:23', NULL, 'inactive', 0, 0, 1),
(2444, 131, '2.01.04.00', 'Hutang Dagang Pemeliharaan Pabrik', 0, '2024-10-10 16:08:23', NULL, 'inactive', 0, 0, 1),
(2445, 131, '2.01.05.00', 'Hutang Dagang Perlengkapan Lab', 0, '2024-10-10 16:08:23', NULL, 'inactive', 0, 0, 1),
(2446, 131, '2.01.06.00', 'Hutang Dagang Bahan Bakar', 0, '2024-10-10 16:08:23', NULL, 'inactive', 0, 0, 1),
(2447, 132, '2010201', 'Hutang Pemegang Saham', 0, '2024-10-10 16:16:19', '2026-06-17 09:44:47', 'active', 0, 0, 1),
(2448, 132, '2010202', 'Hutang Pihak ke-3', 0, '2024-10-10 16:16:19', '2026-06-17 09:45:21', 'active', 0, 0, 1),
(2449, 132, '2010203', 'Hutang Direksi', 0, '2024-10-10 16:16:19', '2026-06-17 09:45:50', 'active', 0, 0, 1),
(2450, 132, '2010204', 'Hutang Afiliasi', 0, '2024-10-10 16:16:19', '2026-06-17 09:46:19', 'active', 0, 0, 1),
(2451, 132, '2010205', 'Hutang Lain-Lain', 0, '2024-10-10 16:16:19', '2026-06-17 09:48:56', 'active', 0, 0, 1),
(2452, 132, '2.02.06.00', 'By yg msh hrs dibayar - Bahan Bakar / Gas', 0, '2024-10-10 16:16:19', NULL, 'inactive', 0, 0, 1),
(2453, 132, '2.02.07.00', 'By yg msh hrs dibayar - Asuransi', 0, '2024-10-10 16:16:19', NULL, 'inactive', 0, 0, 1),
(2454, 132, '2.02.08.00', 'By yg msh hrs dibayar - Klinik', 0, '2024-10-10 16:16:19', NULL, 'inactive', 0, 0, 1),
(2455, 132, '2.02.09.00', 'By yg msh hrs dibayar - Kendaraan', 0, '2024-10-10 16:16:19', NULL, 'inactive', 0, 0, 1),
(2456, 132, '2.02.10.00', 'By yg msh hrs dibayar - Gaji & Upah', 0, '2024-10-10 16:16:19', NULL, 'inactive', 0, 0, 1),
(2457, 133, '2010301', 'PPN Keluaran', 0, '2024-10-10 16:19:38', '2026-06-17 09:50:33', 'active', 0, 0, 1),
(2458, 133, '2010302', 'Hutang Pajak - PPh 21', 0, '2024-10-10 16:20:33', '2026-06-17 09:51:00', 'active', 0, 0, 1),
(2459, 133, '2010303', 'Hutang Pajak - PPh 23', 0, '2024-10-10 16:20:33', '2026-06-17 09:51:28', 'active', 0, 0, 1),
(2460, 133, '2010304', 'Hutang Pajak - PPh 25/29', 0, '2024-10-10 16:20:33', '2026-06-17 09:53:03', 'active', 0, 0, 1),
(2461, 133, '2010307', 'Hutang Pajak - PPh 26', 0, '2024-10-10 16:20:33', '2026-06-17 09:53:28', 'active', 0, 0, 1),
(2462, 133, '2010308', 'Hutang Pajak - PPh 4 ( 2 ) Yang ditangguhkan', 0, '2024-10-10 16:20:33', '2026-06-17 09:53:55', 'active', 0, 0, 1),
(2464, 133, '2010310', 'Hutang Pajak - PPh 4 (2) PP 46 (Final)', 0, '2024-10-10 16:20:33', '2026-06-17 09:55:32', 'active', 0, 0, 1),
(2465, 135, '2010401', 'Akrual Gaji', 0, '2024-10-10 16:21:18', '2026-06-17 09:58:45', 'active', 0, 0, 1),
(2466, 135, '2010402', 'Akrual THR', 0, '2024-10-10 16:21:18', '2026-06-17 09:59:09', 'active', 0, 0, 1),
(2467, 135, '2010403', 'Akrual Listrik, Telepon, Air dan Internet', 0, '2024-10-10 16:21:18', '2026-06-17 09:59:32', 'active', 0, 0, 1),
(2468, 135, '2010404', 'Akrual Perkantoran dan Layanan Umum', 0, '2024-10-10 16:21:18', '2026-06-17 09:59:58', 'active', 0, 0, 1),
(2469, 135, '2010405', 'Akrual Biaya Pendidikan dan Diklat', 0, '2024-10-10 16:21:18', '2026-06-17 10:00:20', 'active', 0, 0, 1),
(2470, 135, '2010406', 'Akrual BPJS Kesehatan', 0, '2024-10-10 16:21:18', '2026-06-17 10:01:00', 'active', 0, 0, 1),
(2471, 135, '2010407', 'Akrual BPJS Ketenagakerjaan', 0, '2024-10-10 16:21:18', '2026-06-17 10:01:23', 'active', 0, 0, 1),
(2472, 135, '2010408', 'Akrual Fee Audit', 0, '2024-10-10 16:21:18', '2026-06-17 10:01:50', 'active', 0, 0, 1),
(2473, 135, '2010409', 'Akrual Fee Konsultan', 0, '2024-10-10 16:21:18', '2026-06-17 10:02:23', 'active', 0, 0, 1),
(2474, 135, '2010410', 'Akrual Fee Legal', 0, '2024-10-10 16:21:18', '2026-06-17 10:02:47', 'active', 0, 0, 1),
(2475, 135, '2010411', 'Akrual Fee Komisi', 0, '2024-10-10 16:22:15', '2026-06-17 10:03:23', 'active', 0, 0, 1),
(2476, 135, '2010412', 'Akrual Fee Marketing', 0, '2024-10-10 16:22:15', '2026-06-17 10:04:00', 'active', 0, 0, 1),
(2477, 136, '2010501', 'Sewa Diterima Dimuka', 0, '2024-10-10 16:22:15', '2026-06-17 10:06:31', 'active', 0, 0, 1),
(2478, 136, '2010502', 'Pendapatan Proyek Diterima Dimuka', 0, '2024-10-10 16:22:15', '2026-06-17 10:06:59', 'active', 0, 0, 1),
(2479, 136, '2010503', 'Pendapatan Diterima Dimuka Lainnya', 0, '2024-10-10 16:22:15', '2026-06-17 10:07:26', 'active', 0, 0, 1),
(2480, 137, '2010601', 'Hutang Titipan', 0, '2024-10-10 16:29:14', '2026-06-17 10:08:03', 'active', 0, 0, 1),
(2481, 137, '2010698', 'Clearing Account Piutang Karyawan/Pemegang Saham', 0, '2024-10-10 16:29:14', '2026-06-17 10:08:28', 'active', 0, 0, 1),
(2482, 137, '2010699', 'Clearing Account Uang Muka Supplier/Subkon/Mandor', 0, '2024-10-10 16:29:14', '2026-06-17 10:08:56', 'active', 0, 0, 1),
(2483, 137, '2.99.04.00', 'Hutang Bank - OCBC', 0, '2024-10-10 16:29:14', NULL, 'inactive', 0, 0, 1),
(2484, 138, '3010101', 'Modal Saham', 0, '2024-10-10 16:38:17', '2026-06-17 10:16:05', 'active', 0, 0, 1),
(2485, 138, '3010102', 'Tambahan Modal Disetor', 0, '2024-10-10 16:38:17', '2026-06-17 10:16:28', 'active', 0, 0, 1),
(2486, 26, '3030101', 'Laba s/d Bulan Lalu', 0, '2024-10-10 16:38:45', '2026-06-17 10:17:40', 'active', 2, 0, 1),
(2487, 139, '4010101', 'Pendapatan Jasa Konstruksi - Perencanaan (Design) ', 0, '2024-10-10 16:58:01', '2026-06-17 10:36:00', 'active', 0, 0, 1),
(2488, 139, '4010102', 'Pendapatan Jasa Konstruksi - Pelaksanaan ', 0, '2024-10-10 16:58:01', '2026-06-17 10:36:30', 'active', 0, 0, 1),
(2489, 140, '5010101', 'Harga Pokok Proyek', 0, '2024-10-10 16:58:27', '2026-06-17 10:40:43', 'active', 0, 0, 1),
(2490, 140, '5010102', 'Barang Jadi yang Terjual', 0, '2024-10-10 16:58:27', '2026-06-17 10:41:20', 'active', 0, 0, 1),
(2491, 141, '6.01.00.00', 'Biaya Material Proyek', 0, '2024-10-10 17:15:45', '2025-03-07 03:28:49', 'inactive', 0, 0, 1),
(2492, 141, '6.02.00.00', 'Gaji & Upah Tenaga Kerja Langsung', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2493, 141, '6.03.00.00', 'Biaya Indirect Cost', 0, '2024-10-10 17:15:45', '2025-01-03 01:09:08', 'inactive', 0, 0, 1),
(2494, 141, '6.03.01.00', 'BOP - Biaya Gaji & Upah tenaga kerja tak langsung', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2495, 141, '6.03.02.00', 'BOP - Pemakaian Bahan Penolong Produksi', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2496, 141, '6.03.03.00', 'BOP - Air', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2497, 141, '6.03.04.00', 'BOP - Listrik', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2498, 141, '6.03.05.00', 'BOP - bahan Bakar', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2499, 141, '6.03.06.00', 'BOP - Asuransi', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2500, 141, '6.03.07.00', 'BOP - Pemeliharaan Pabrik', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2501, 141, '6.03.08.00', 'BOP - Perlengkapan Pabrik & Limbah', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2502, 141, '6.03.09.00', 'BOP - Perlengkapan Laboratorium', 0, '2024-10-10 17:15:45', NULL, 'inactive', 0, 0, 1),
(2503, 186, '6080110', 'Amortisasi Aktiva Lain - Lain', 0, '2024-10-10 17:15:45', '2026-06-17 11:53:58', 'active', 0, 0, 1),
(2504, 141, '6.03.10.01', 'Bop - Penyusutan Peralatan Lab', 0, '2024-10-10 17:16:27', NULL, 'inactive', 0, 2503, 1),
(2505, 141, '6.03.10.02', 'Bop - Penyusutan Peralatan Pabrik', 0, '2024-10-10 17:16:27', NULL, 'inactive', 0, 2503, 1),
(2506, 141, '6.03.10.03', 'Bop - Penyusutan Mesin - Mesin', 0, '2024-10-10 17:16:27', NULL, 'inactive', 0, 2503, 1),
(2507, 141, '6.03.10.04', 'Bop - Penyusutan Instalasi', 0, '2024-10-10 17:16:27', NULL, 'inactive', 0, 2503, 1),
(2508, 141, '6010101', 'Beban Gaji Karyawan', 0, '2024-10-10 17:17:30', '2026-06-17 10:48:46', 'active', 0, 0, 1),
(2509, 141, '6010102', 'Beban Overtime', 0, '2024-10-10 17:17:30', '2026-06-17 10:50:50', 'active', 0, 0, 1),
(2510, 141, '6010105', 'Tunjangan Komputer', 0, '2024-10-10 17:17:30', '2026-06-17 10:52:34', 'active', 0, 0, 1),
(2511, 141, '6010106', 'Tunjangan Telepon', 0, '2024-10-10 17:17:30', '2026-06-17 10:53:05', 'active', 0, 0, 1),
(2512, 141, '6010107', 'Tunjangan Pribadi Direktur & Pemegang Saham', 0, '2024-10-10 17:17:30', '2026-06-17 10:53:36', 'active', 0, 0, 1),
(2513, 141, '6010108', 'Tunjangan Asuransi', 0, '2024-10-10 17:17:30', '2026-06-17 10:54:11', 'active', 0, 0, 1),
(2514, 178, '6020101', 'Beban ATK', 0, '2024-10-10 17:17:53', '2026-06-17 10:59:27', 'active', 0, 0, 1),
(2515, 178, '6020102', 'Beban Fotocopy', 0, '2024-10-10 17:17:53', '2026-06-17 10:59:58', 'active', 0, 0, 1),
(2516, 187, '6090102', 'Fee Jasa Konsultan Pajak dan Akunting', 0, '2024-10-10 17:17:53', '2026-06-17 11:55:04', 'active', 0, 0, 1),
(2517, 178, '6020105', 'Beban Canang dan Keagamaan lainnya', 0, '2024-10-10 17:17:53', '2026-06-17 11:01:50', 'active', 0, 0, 1),
(2518, 178, '6020106', 'Sumbangan dan Iuran', 0, '2024-10-10 17:17:53', '2026-06-17 11:02:33', 'active', 0, 0, 1),
(2519, 178, '6020107', 'Beban Pengiriman/Kurir/Pos', 0, '2024-10-10 17:17:53', '2026-06-17 11:03:11', 'active', 0, 0, 1),
(2520, 178, '6020109', 'Beban Perlengkapan dan Alat Kantor Lainnya', 0, '2024-10-10 17:17:53', '2026-06-17 11:04:21', 'active', 0, 0, 1),
(2521, 178, '6020110', 'Beban Kearsipan dan Protokoler', 0, '2024-10-10 17:17:53', '2026-06-17 11:04:50', 'active', 0, 0, 1),
(2522, 178, '6020111', 'Beban Pengurusan Ijin/akte Perusahaan', 0, '2024-10-10 17:17:53', '2026-06-17 11:05:21', 'active', 0, 0, 1),
(2523, 178, '6020112', 'Beban Sertifikasi', 0, '2024-10-10 17:17:53', '2026-06-17 11:05:59', 'active', 0, 0, 1),
(2524, 178, '6020113', 'Beban Perkantoran Lainnya', 0, '2024-10-10 17:17:53', '2026-06-17 11:06:30', 'active', 0, 0, 1),
(2525, 178, '6020114', 'Beban Notaris', 0, '2024-10-10 17:17:53', '2026-06-17 11:06:59', 'active', 0, 0, 1),
(2526, 178, '6020115', 'Beban Keamanan', 0, '2024-10-10 17:17:53', '2026-06-17 11:07:27', 'active', 0, 0, 1),
(2527, 178, '6020116', 'Beban Representasi & Perjamuan', 0, '2024-10-10 17:17:53', '2026-06-17 11:08:04', 'active', 0, 0, 1),
(2528, 179, '6030101', 'Beban BBM Transportasi', 0, '2024-10-10 17:17:53', '2026-06-17 11:08:34', 'active', 0, 0, 1),
(2529, 179, '6030102', 'Beban Langganan Internet', 0, '2024-10-10 17:17:53', '2026-06-17 11:09:43', 'active', 0, 0, 1),
(2530, 179, '6030103', 'Beban Telepon', 0, '2024-10-10 17:17:53', '2026-06-17 11:10:14', 'active', 0, 0, 1),
(2531, 179, '6030104', 'Beban Listrik', 0, '2024-10-10 17:17:53', '2026-06-17 11:10:42', 'active', 0, 0, 1),
(2532, 179, '6030105', 'Beban Air', 0, '2024-10-10 17:17:53', '2026-06-17 11:11:27', 'active', 0, 0, 1),
(2533, 170, '1021002', 'Akumulasi Amortisasi Sewa Jangka Panjang', 0, '2024-10-10 17:20:56', '2026-06-17 09:34:03', 'active', 0, 0, 1),
(2534, 173, '1021101', 'Nilai Perolehan Aset Sewa Hak Guna Usaha', 0, '2024-10-10 17:20:56', '2026-06-17 09:34:36', 'active', 0, 0, 1),
(2535, 173, '1021102', 'Akumulasi Amortisasi Aset Sewa Hak Guna Usaha', 0, '2024-10-10 17:20:56', '2026-06-17 09:35:03', 'active', 0, 0, 1),
(2536, 131, '2010101', 'Hutang Supplier', 0, '2024-10-10 17:20:56', '2026-06-17 09:40:38', 'active', 0, 0, 1),
(2537, 131, '2010102', 'Hutang Subkontraktor', 0, '2024-10-10 17:20:56', '2026-06-17 09:41:06', 'active', 0, 0, 1),
(2538, 131, '2010103', 'Hutang Retensi', 0, '2024-10-10 17:20:56', '2026-06-17 09:41:53', 'active', 0, 0, 1),
(2539, 145, '9.01.00.00', 'Penghasilan bunga Deposito', 0, '2024-10-10 17:21:16', NULL, 'inactive', 0, 0, 1),
(2540, 184, '6060102', 'Konsumsi', 0, '2024-10-10 17:21:16', '2026-06-17 11:37:39', 'active', 0, 0, 1),
(2541, 184, '6060103', 'Perlengkapan Ruangan', 0, '2024-10-10 17:21:16', '2026-06-17 11:38:18', 'active', 0, 0, 1),
(2542, 184, '6060104', 'Pemeliharaan Fasilitas Akomodasi Tenaga', 0, '2024-10-10 17:21:16', '2026-06-17 11:39:04', 'active', 0, 0, 1),
(2543, 185, '6070101', 'Pajak Bumi dan Bangunan', 0, '2024-10-10 17:21:16', '2026-06-17 11:39:34', 'active', 0, 0, 1),
(2544, 185, '6070103', 'Asuransi untuk Aktiva Tetap', 0, '2024-10-10 17:21:16', '2026-06-17 11:41:24', 'active', 0, 0, 1),
(2545, 185, '6070104', 'Pajak Air Bawah Tanah', 0, '2024-10-10 17:21:16', '2026-06-17 11:41:58', 'active', 0, 0, 1),
(2554, 141, '6010110', 'THR, Bonus', 0, '2024-11-28 16:36:05', '2026-06-17 10:55:39', 'active', 0, 0, 1),
(2558, 141, '11111111', 'AkunTestLink99', 0, '2025-01-07 13:24:24', '2025-01-07 13:30:12', 'inactive', 0, 0, 1),
(2559, 141, '6.01.001.00', ' Biaya Upah Harian Proyek ', 0, '2025-02-06 14:18:33', '2025-04-22 16:01:18', 'inactive', 0, 0, 1),
(2560, 141, '6.01.001.01', 'Biaya Upah Borongan Furniture Proyek ', 0, '2025-03-07 03:30:19', '2025-04-29 14:24:31', 'inactive', 0, 0, 1),
(2561, 141, '6010109', 'Tunjangan PPh 21', 0, '2025-03-07 06:03:22', '2026-06-17 10:54:49', 'active', 0, 0, 1),
(2562, 116, '1010101', 'Kas', 0, '2025-04-21 09:30:24', '2026-06-15 14:23:10', 'active', 0, 0, 1),
(2564, 141, '6.01.002.00', 'Biaya Subkon Baja Ringan Proyek', 0, '2025-04-22 16:16:13', '2025-04-29 11:08:12', 'inactive', 0, 0, 1),
(2565, 141, '6.01.002.01', 'Biaya Subkon Konstruksi Besi Proyek', 0, '2025-04-22 16:18:40', '2025-04-29 11:08:41', 'inactive', 0, 0, 1),
(2566, 141, '6.01.003.00', 'Biaya Overhead Proyek - dll', 0, '2025-04-22 16:19:53', '2025-04-29 11:11:26', 'inactive', 0, 0, 1),
(2567, 141, '6.01.003.01', 'Biaya Overhead Proyek - Keamanan ', 0, '2025-04-22 16:21:04', '2025-04-29 11:10:42', 'inactive', 0, 0, 1),
(2568, 141, '6.01.003.02', 'Biaya Overhead Proyek - Koordinasi ', 0, '2025-04-22 16:21:47', NULL, 'inactive', 0, 0, 0),
(2569, 141, '6.01.003.03', 'Biaya Overhead Proyek - Mobilisasi ', 0, '2025-04-22 16:22:13', '2025-04-29 11:10:11', 'inactive', 0, 0, 1),
(2570, 141, '6.01.003.04', 'Biaya Overhead Proyek - Rapat2', 0, '2025-04-22 16:22:43', NULL, 'inactive', 0, 0, 0),
(2571, 141, '6.01.003.05', 'Biaya Overhead Proyek - ATK', 0, '2025-04-22 16:23:02', NULL, 'inactive', 0, 0, 0),
(2572, 141, '6.01.003.06', 'Biaya Overhead Proyek - Penalty ', 0, '2025-04-22 16:23:30', NULL, 'inactive', 0, 0, 0),
(2573, 141, '6.01.003.07', 'Biaya Overhead Proyek - Kontrakan Pekerja ', 0, '2025-04-22 16:23:51', NULL, 'inactive', 0, 0, 0),
(2574, 141, '6.01.003.08', 'Biaya Overhead Proyek - Listrik Kerja', 0, '2025-04-22 16:24:14', NULL, 'inactive', 0, 0, 0),
(2575, 141, '6.01.003.09', 'Biaya Overhead Proyek - Deposit ', 0, '2025-04-22 16:24:44', NULL, 'inactive', 0, 0, 0),
(2576, 141, '6.01.003.10', 'Biaya Overhead Proyek - Aanwijzing ', 0, '2025-04-22 16:25:22', '2025-04-29 11:11:45', 'inactive', 0, 0, 1),
(2577, 141, '6.01.003.11', 'Biaya Overhead Proyek - K3', 0, '2025-04-22 16:25:46', NULL, 'inactive', 0, 0, 0),
(2578, 140, '5.03.001.06', 'HPP - Biaya Upah Harian Proyek', 0, '2025-04-30 11:55:28', '2025-07-02 11:55:24', 'inactive', 0, 0, 1),
(2579, 140, '5.03.001.01', 'HPP - Biaya Upah Borongan Furniture Proyek', 0, '2025-04-30 12:00:00', NULL, 'inactive', 0, 0, 1),
(2580, 140, '5.03.002.00', 'HPP - Biaya Subkon Baja Ringan Proyek', 0, '2025-04-22 16:16:13', '2025-04-29 11:08:12', 'inactive', 0, 0, 1),
(2581, 140, '5.03.003.00', 'HPP - Biaya Overhead Proyek - dll', 0, '2025-04-22 16:19:53', '2025-04-29 11:11:26', 'inactive', 0, 0, 1),
(2582, 140, '5.03.003.03', 'HPP - Biaya Overhead Proyek - Mobdemob', 0, '2025-04-22 16:22:13', '2025-07-09 17:15:57', 'inactive', 0, 0, 1),
(2583, 140, '5.03.003.01', 'HPP - Biaya Overhead Proyek - Keamanan ', 0, '2025-04-22 16:21:04', '2025-04-29 11:10:42', 'inactive', 0, 0, 1),
(2584, 140, '5.03.003.02', 'HPP - Biaya Overhead Proyek - Koordinasi, Retribusi, Sumbangan Proyek', 0, '2025-04-22 16:21:47', '2025-07-09 17:19:04', 'inactive', 0, 0, 1),
(2585, 186, '6080103', 'Penyusutan Furniture', 0, '2025-04-22 16:22:43', '2026-06-17 11:46:57', 'active', 0, 0, 1),
(2586, 186, '6080104', 'Penyusutan Inventaris Kantor', 0, '2025-04-22 16:23:02', '2026-06-17 11:47:34', 'active', 0, 0, 1),
(2587, 186, '6080105', 'Penyusutan Komputer', 0, '2025-04-22 16:23:30', '2026-06-17 11:48:09', 'active', 0, 0, 1),
(2588, 140, '5.03.002.01', 'HPP - Biaya Subkon Konstruksi Besi Proyek', 0, '2025-04-22 16:18:40', '2025-04-29 11:08:41', 'inactive', 0, 0, 1),
(2589, 186, '6080106', 'Penyusutan Kendaraan', 0, '2025-04-22 16:23:51', '2026-06-17 11:50:57', 'active', 0, 0, 1),
(2590, 186, '6080107', 'Penyusutan Aktiva Lain - Lain', 0, '2025-04-22 16:24:14', '2026-06-17 11:51:44', 'active', 0, 0, 1),
(2591, 186, '6080108', 'Amortisasi Sistem-Sistem', 0, '2025-04-22 16:24:44', '2026-06-17 11:52:48', 'active', 0, 0, 1),
(2592, 140, '5.03.003.10', 'HPP - Biaya Overhead Proyek - Aanwijzing ', 0, '2025-04-22 16:25:22', '2025-04-29 11:11:45', 'inactive', 0, 0, 1),
(2593, 186, '6080109', 'Amortisasi Sewa Jangka Panjang', 0, '2025-04-22 16:25:46', '2026-06-17 11:53:34', 'active', 0, 0, 1),
(2594, 140, '5010103', 'Harga Pokok Proyek - Upah Tukang ', 0, '2024-10-10 17:15:45', '2026-06-17 10:47:39', 'active', 0, 0, 1),
(2595, 140, '5.04.00.00', 'HPP - Biaya Indirect Cost', 0, '2024-10-10 17:15:45', '2025-01-03 01:09:08', 'inactive', 0, 0, 1),
(2596, 140, '5.03.002.02', 'HPP - Biaya Subkon Kusen Alumunium & Kaca Proyek', 0, '2025-05-06 17:37:33', '2025-05-06 17:40:16', 'inactive', 0, 0, 1),
(2597, 140, '5.03.002.03', 'HPP - Biaya Subkon Sofa Proyek', 0, '2025-05-06 17:40:59', '2025-05-06 17:41:10', 'inactive', 0, 0, 1),
(2598, 140, '5.03.002.04', 'HPP - Biaya Subkon Folding Gate Proyek', 0, '2025-05-06 17:41:33', NULL, 'inactive', 0, 0, 1),
(2599, 140, '5.03.002.05', 'HPP - Biaya Subkon Besi & Railing Proyek', 0, '2025-05-06 17:41:57', NULL, 'inactive', 0, 0, 1),
(2600, 140, '5.03.002.06', 'HPP - Biaya Subkon dll Proyek', 0, '2025-05-06 17:42:21', NULL, 'inactive', 0, 0, 1),
(2601, 140, '5.03.001.02', 'HPP - Biaya Upah Borongan Sipil Proyek', 0, '2025-05-06 17:42:45', NULL, 'inactive', 0, 0, 1),
(2602, 140, '5.03.001.03', 'HPP - Biaya Upah Borongan ME Proyek', 0, '2025-05-06 17:43:06', NULL, 'inactive', 0, 0, 1),
(2603, 140, '5.03.001.04', 'HPP - Biaya Upah Borongan Pengeboran Air Proyek', 0, '2025-05-06 17:43:23', NULL, 'inactive', 0, 0, 1),
(2604, 140, '5.03.001.05', 'HPP - Biaya Upah Borongan dll Proyek', 0, '2025-05-06 17:43:47', NULL, 'inactive', 0, 0, 1),
(2605, 141, '6.01.003.12', 'Biaya Overhead Proyek - Survey', 0, '2025-06-24 13:31:17', NULL, 'inactive', 0, 0, 1),
(2606, 141, '6010103', 'Tunjangan Transport', 0, '2025-06-24 13:33:28', '2026-06-17 10:51:23', 'active', 0, 0, 1),
(2607, 141, '6010104', 'Tunjangan Makan', 0, '2025-06-24 13:34:50', '2026-06-17 10:52:06', 'active', 0, 0, 1),
(2608, 179, '6030106', 'Beban Koran dan Majalah', 0, '2025-06-24 14:03:01', '2026-06-17 11:11:55', 'active', 0, 0, 1),
(2609, 185, '6070102', 'Pajak Kendaraan Bermotor', 0, '2025-06-24 14:04:09', '2026-06-17 11:40:36', 'active', 0, 0, 1),
(2610, 178, '6020103', 'Perlengkapan Komputer Habis Pakai', 0, '2025-06-24 15:40:48', '2026-06-17 11:00:30', 'active', 0, 0, 1),
(2611, 178, '6020104', 'Beban Iklan, Rekrutmen dan Subscription', 0, '2025-06-24 15:41:07', '2026-06-17 11:01:12', 'active', 0, 0, 1),
(2612, 187, '6090101', 'Fee Jasa Audit', 0, '2025-06-27 15:13:20', '2026-06-17 11:54:35', 'active', 0, 0, 1),
(2613, 179, '6030107', 'Beban Gas', 0, '2025-06-27 15:51:25', '2026-06-17 11:12:33', 'active', 0, 0, 1),
(2614, 187, '6090103', 'Fee Jasa Konsultan Hukum', 0, '2025-06-27 15:52:09', '2026-06-17 11:55:30', 'active', 0, 0, 1),
(2615, 180, '6040102', 'Pemeliharaan Mesin dan peralatan', 0, '2025-06-27 15:52:33', '2026-06-17 11:16:13', 'active', 0, 0, 1),
(2616, 180, '6040103', 'Pemeliharaan Inventaris Kantor', 0, '2025-06-27 15:53:07', '2026-06-17 11:16:53', 'active', 0, 0, 1),
(2617, 180, '6040104', 'Pemeliharaan Kendaraan', 0, '2025-06-27 15:53:24', '2026-06-17 11:17:26', 'active', 0, 0, 1),
(2618, 180, '6040105', 'Pemeliharaan Sistem-Sistem', 0, '2025-06-27 15:53:50', '2026-06-17 11:18:00', 'active', 0, 0, 1),
(2619, 180, '6040106', 'Beban Sewa Peralatan Kantor', 0, '2025-06-27 15:54:12', '2026-06-17 11:18:36', 'active', 0, 0, 1),
(2620, 180, '6040107', 'Beban Sewa Tanah dan Bangunan', 0, '2025-06-27 15:54:40', '2026-06-17 11:19:05', 'active', 0, 0, 1),
(2621, 180, '6040108', 'Beban Sewa Kendaraan', 0, '2025-06-27 15:55:53', '2026-06-17 11:19:41', 'active', 0, 0, 1),
(2622, 187, '6090104', 'Fee Jasa Konsultan IT', 0, '2025-06-27 15:56:33', '2026-06-17 11:55:53', 'active', 0, 0, 1),
(2623, 180, '6040112', 'Beban Kebersihan', 0, '2025-06-27 15:56:56', '2026-06-17 11:21:57', 'active', 0, 0, 1),
(2624, 183, '6050101', 'Seminar', 0, '2025-06-27 15:57:19', '2026-06-17 11:23:08', 'active', 0, 0, 1),
(2625, 183, '6050102', 'Pelatihan/Workshop', 0, '2025-06-27 15:57:38', '2026-06-17 11:23:32', 'active', 0, 0, 1),
(2626, 183, '6050103', 'Pendidikan Reguler', 0, '2025-06-27 15:58:12', '2026-06-17 11:35:01', 'active', 0, 0, 1),
(2627, 180, '6040109', 'Beban Sewa Kantor', 0, '2025-06-27 16:46:30', '2026-06-17 11:20:10', 'active', 0, 0, 1),
(2628, 180, '6040110', 'Beban Sewa Kontrakan', 0, '2025-06-27 16:47:22', '2026-06-17 11:20:47', 'active', 0, 0, 1),
(2629, 180, '6040111', 'Alat Bantu', 0, '2025-06-27 16:48:04', '2026-06-17 11:21:19', 'active', 0, 0, 1),
(2630, 179, '6030108', 'Beban Akomodasi dan Transportasi Dalam Negeri', 0, '2025-06-27 17:04:24', '2026-06-17 11:13:01', 'active', 0, 0, 1),
(2631, 179, '6030109', 'Beban Akomodasi dan Transportasi Luar Negeri', 0, '2025-06-27 18:16:41', '2026-06-17 11:13:37', 'active', 0, 0, 1),
(2632, 140, '5.03.003.12', 'HPP - Biaya Overhead Proyek - Fee Marketing/Sales', 0, '2025-06-27 20:50:25', NULL, 'inactive', 0, 0, 1),
(2636, 140, '5.03.001.00', 'HPP - Biaya Upah Harian, Borongan, dll', 0, '2025-07-02 11:55:53', '2025-07-02 12:20:36', 'inactive', 0, 0, 1),
(2637, 128, '1021201', 'Investasi Saham PT Telemitra Globalindo', 0, '2025-07-03 07:36:53', '2026-06-29 09:34:14', 'active', 0, 0, 1),
(2638, 180, '6040101', 'Pemeliharaan Bangunan', 0, '2025-07-03 16:47:26', '2026-06-17 11:14:15', 'active', 0, 0, 1),
(2639, 183, '6050104', 'Riset', 0, '2025-07-04 09:52:18', '2026-06-17 11:35:25', 'active', 0, 0, 1),
(2640, 184, '6060101', 'Biaya alat-alat dan keperluan dapur', 0, '2025-07-08 11:28:08', '2026-06-17 11:36:39', 'active', 0, 0, 1),
(2641, 183, '6050105', 'Raker', 0, '2025-07-08 12:39:59', '2026-06-17 11:35:57', 'active', 0, 0, 1),
(2642, 139, '4010103', 'Pendapatan Jasa Konstruksi - Terintegrasi', 0, '2025-07-08 13:55:58', '2026-06-17 10:36:57', 'active', 0, 0, 1),
(2643, 139, '4010104', 'Pendapatan Barang Hasil Produksi', 0, '2025-07-08 14:07:37', '2026-06-17 10:37:22', 'active', 0, 0, 1),
(2644, 128, '1020802', 'Akumulasi Amortisasi Aktiva Lain-lain', 0, '2025-07-09 13:18:56', '2026-06-17 09:32:07', 'active', 0, 0, 1),
(2645, 178, '6020108', 'Beban Materai & Adm Perjanjian', 0, '2025-07-16 10:14:06', '2026-06-17 11:03:48', 'active', 0, 0, 1),
(2646, 185, '6070105', 'Retribusi Material', 0, '2025-11-04 10:21:25', '2026-06-17 11:42:40', 'active', 0, 0, 1),
(2647, 185, '6070106', 'Beban Asuransi Umum', 0, '2025-11-05 08:24:36', '2026-06-17 11:43:48', 'active', 0, 0, 1),
(2648, 169, '1020901', 'Nilai Perolehan Sistem-Sistem', 0, '2025-11-11 16:16:00', '2026-06-17 09:32:40', 'active', 0, 0, 1),
(2655, 116, '1010199', 'Kas Internal', 0, '2026-06-15 16:35:27', NULL, 'active', 0, 0, 1),
(2656, 116, '1010102', 'Ayat Silang', 0, '2026-06-15 16:36:03', NULL, 'active', 0, 0, 1),
(2657, 116, '1010205', 'Bank BRI 037801002914305 - BRI DSRA', 0, '2026-06-15 16:41:20', NULL, 'active', 0, 0, 1),
(2658, 116, '1010206', 'Bank BTN 00197-01-30-000108-0', 0, '2026-06-15 16:41:48', NULL, 'active', 0, 0, 1),
(2659, 116, '1010207', 'Bank BJB', 0, '2026-06-15 16:42:21', NULL, 'active', 0, 0, 1),
(2660, 116, '1010208', 'Bank DKI CBG Walikota', 0, '2026-06-15 16:43:06', NULL, 'active', 0, 0, 1),
(2661, 116, '1010209', 'Bank BRI KMK 204601000971566', 0, '2026-06-15 16:43:39', NULL, 'active', 0, 0, 1),
(2662, 116, '1010210', 'Bank Mandiri 1660021131313', 0, '2026-06-15 16:43:56', '2026-06-15 16:45:01', 'active', 0, 0, 1),
(2663, 116, '1010298', 'Bank BRI (Internal)', 0, '2026-06-15 16:46:14', NULL, 'active', 0, 0, 1),
(2664, 116, '1010299', 'Bank BCA 5000-752802 (Internal)', 0, '2026-06-15 16:46:39', NULL, 'active', 0, 0, 1),
(2665, 119, '1010303', 'Piutang Retensi', 0, '2026-06-15 16:48:23', NULL, 'active', 0, 0, 1),
(2666, 119, '1010304', 'Piutang Usaha Afiliasi', 0, '2026-06-15 16:48:54', NULL, 'active', 0, 0, 1),
(2667, 119, '1010305', 'Piutang Realisasi', 0, '2026-06-15 16:49:35', NULL, 'active', 0, 0, 1),
(2668, 119, '1010398', 'Cadangan Piutang Usaha Tak Tertagih', 0, '2026-06-15 16:50:05', NULL, 'active', 0, 0, 1),
(2669, 119, '1010399', 'Tagihan atas Kemajuan Kontrak Konstruksi', 0, '2026-06-15 16:50:24', NULL, 'active', 0, 0, 1),
(2670, 120, '1010403', 'Piutang Karyawan', 0, '2026-06-15 16:52:27', NULL, 'active', 0, 0, 1),
(2671, 120, '1010404', 'Piutang Pihak Berelasi', 0, '2026-06-15 16:52:53', NULL, 'active', 0, 0, 1),
(2672, 120, '1010404', 'Piutang Pihak Berelasi', 0, '2026-06-15 16:52:53', NULL, 'inactive', 0, 0, 1),
(2673, 120, '1010405', 'Piutang Pihak ke-3', 0, '2026-06-15 16:55:19', NULL, 'active', 0, 0, 1),
(2674, 120, '1010405', 'Piutang Pihak ke-3', 0, '2026-06-15 16:55:19', NULL, 'inactive', 0, 0, 1),
(2675, 120, '1010405', 'Piutang Pihak ke-3', 0, '2026-06-15 16:55:24', NULL, 'inactive', 0, 0, 1),
(2676, 120, '1010405', 'Piutang Pihak ke-3', 0, '2026-06-15 16:55:24', NULL, 'inactive', 0, 0, 1),
(2677, 120, '1010406', 'Piutang Nonusaha Subkon/Mandor/Supplier', 0, '2026-06-15 16:57:32', NULL, 'active', 0, 0, 1),
(2678, 121, '1010503', 'Persediaan Bahan Produksi', 0, '2026-06-15 17:02:37', '2026-06-15 17:03:09', 'active', 0, 0, 1),
(2679, 121, '1010505', 'Pekerjaan Dalam Proses', 0, '2026-06-15 17:05:19', NULL, 'active', 0, 0, 1),
(2680, 121, '1010506', 'Upah Pekerja', 0, '2026-06-15 17:05:59', NULL, 'active', 0, 0, 1),
(2681, 123, '1010603', 'Uang Muka Supplier', 0, '2026-06-15 17:08:38', NULL, 'active', 0, 0, 1),
(2682, 123, '1010604', 'Uang Muka Subkon/Mandor/Tukang', 0, '2026-06-15 17:09:05', NULL, 'active', 0, 0, 1),
(2683, 123, '1010605', 'Uang Muka Pihak Berelasi', 0, '2026-06-15 17:09:33', NULL, 'active', 0, 0, 1),
(2684, 123, '1010606', 'Uang Muka Pihak Ketiga', 0, '2026-06-15 17:10:05', NULL, 'active', 0, 0, 1),
(2685, 123, '1010607', 'Uang Muka Kerja', 0, '2026-06-15 17:10:30', NULL, 'active', 0, 0, 1),
(2686, 123, '1010608', 'Uang Muka Lainnya', 0, '2026-06-15 17:10:53', NULL, 'active', 0, 0, 1),
(2687, 123, '1010699', 'Talangan', 0, '2026-06-15 17:11:24', '2026-06-15 17:12:00', 'active', 0, 0, 1),
(2688, 124, '1010702', 'Pajak Dibayar Dimuka - PPh 4 (2)', 0, '2026-06-15 17:16:27', NULL, 'active', 0, 0, 1),
(2689, 124, '1010704', 'Pajak Dibayar Dimuka - PPh 23', 0, '2026-06-15 17:16:53', NULL, 'active', 0, 0, 1),
(2690, 124, '1010705', 'Pajak Dibayar Dimuka - PPh 21', 0, '2026-06-15 17:17:24', NULL, 'active', 0, 0, 1),
(2691, 124, '1010799', 'Pajak Dibyar Dimuka - PPN', 0, '2026-06-15 17:17:51', NULL, 'active', 0, 0, 1),
(2692, 122, '1010801', 'Investasi Pasar Modal', 0, '2026-06-15 17:19:26', NULL, 'active', 0, 0, 1),
(2693, 122, '1010802', 'Investasi Kerjasama Operasi', 0, '2026-06-15 17:19:53', NULL, 'active', 0, 0, 1),
(2694, 126, '1020201', 'Nilai perolehan bangunan', 0, '2026-06-15 17:26:38', NULL, 'active', 0, 0, 1),
(2695, 126, '1020202', 'Akumulasi Depresiasi bangunan', 0, '2026-06-15 17:27:13', NULL, 'active', 0, 0, 1),
(2696, 133, '2010311', 'Hutang Pajak - PPh 4 (2) Sdr', 0, '2026-06-17 09:56:35', NULL, 'active', 0, 0, 1),
(2697, 133, '2010312', 'Hutang Pajak - Denda', 0, '2026-06-17 09:57:00', NULL, 'active', 0, 0, 1),
(2698, 133, '2010399', 'Hutang Pajak', 0, '2026-06-17 09:57:54', NULL, 'active', 0, 0, 1),
(2699, 135, '2010413', 'Akrual Staff Proyek', 0, '2026-06-17 10:04:34', NULL, 'active', 0, 0, 1),
(2700, 135, '2010414', 'Akrual Lainnya', 0, '2026-06-17 10:04:55', NULL, 'active', 0, 0, 1),
(2701, 134, '2020101', 'Hutang Investor', 0, '2026-06-17 10:12:30', NULL, 'active', 0, 0, 1),
(2702, 134, '2020102', 'Hutang Saham', 0, '2026-06-17 10:13:15', NULL, 'active', 0, 0, 1),
(2703, 134, '2020103', 'Hutang Dividen', 0, '2026-06-17 10:13:46', NULL, 'active', 0, 0, 1),
(2704, 134, '2020104', 'Hutang Leasing & Refinancing', 0, '2026-06-17 10:14:13', NULL, 'active', 0, 0, 1),
(2705, 134, '2020105', 'Hutang Bank', 0, '2026-06-17 10:14:36', NULL, 'active', 0, 0, 1),
(2706, 134, '2020106', 'Hutang Sewa Hak Guna', 0, '2026-06-17 10:15:00', NULL, 'active', 0, 0, 1),
(2707, 134, '2020107', 'Hutang Jangka Panjang Lainnya', 0, '2026-06-17 10:15:24', NULL, 'active', 0, 0, 1),
(2708, 175, '3030102', 'Laba Bulan Ini', 0, '2026-06-17 10:18:21', '2026-06-29 09:57:03', 'active', 1, 0, 1),
(2709, 176, '3040101', 'Prive', 0, '2026-06-17 10:18:58', NULL, 'active', 0, 0, 1),
(2710, 177, '3050101', 'Dividen', 0, '2026-06-17 10:19:17', NULL, 'active', 0, 0, 1),
(2711, 139, '4010105', 'Pendapatan Penjualan Barang Jadi', 0, '2026-06-17 10:38:37', NULL, 'active', 0, 0, 1),
(2712, 139, '4010106', 'Pendapatan Sewa', 0, '2026-06-17 10:39:04', NULL, 'active', 0, 0, 1),
(2713, 139, '4010107', 'Diskon Penjualan', 0, '2026-06-17 10:39:30', NULL, 'active', 0, 0, 1),
(2714, 139, '4010108', 'Pendapatan Diluar Proyek', 0, '2026-06-17 10:39:59', NULL, 'active', 0, 0, 1),
(2715, 141, '6010111', 'BPJS Ketenagakerjaan', 0, '2026-06-17 10:56:10', NULL, 'active', 0, 0, 1),
(2716, 141, '6010112', 'BPJS Kesehatan', 0, '2026-06-17 10:56:46', NULL, 'active', 0, 0, 1),
(2717, 141, '6010113', 'Beban Suka Duka Karyawan', 0, '2026-06-17 10:57:17', NULL, 'active', 0, 0, 1),
(2718, 141, '6010114', 'Beban Pengobatan (P3K)', 0, '2026-06-17 10:57:52', NULL, 'active', 0, 0, 1),
(2719, 141, '6010115', 'Beban Olahraga dan Rekreasi Karyawan', 0, '2026-06-17 10:58:23', NULL, 'active', 0, 0, 1),
(2720, 141, '6010116', 'Seragam/kostum kerja', 0, '2026-06-17 10:58:51', NULL, 'active', 0, 0, 1),
(2721, 187, '6090105', 'Fee Jasa Konsultan Manajemen', 0, '2026-06-17 11:56:25', NULL, 'active', 0, 0, 1),
(2722, 187, '6090106', 'Fee Jasa Konsultan Drafter', 0, '2026-06-17 11:56:43', NULL, 'active', 0, 0, 1),
(2723, 187, '6090107', 'Fee Komisi', 0, '2026-06-17 11:57:07', NULL, 'active', 0, 0, 1),
(2724, 188, '6100101', 'Biaya Promosi', 0, '2026-06-17 13:34:27', NULL, 'active', 0, 0, 1),
(2725, 188, '6100102', 'Biaya Jaminan Penawaran/Uang Muka/Pelaksanaan', 0, '2026-06-17 13:34:45', NULL, 'active', 0, 0, 1),
(2726, 188, '6100103', 'Biaya Iklan', 0, '2026-06-17 13:35:12', NULL, 'active', 0, 0, 1),
(2727, 188, '6100104', 'Biaya Administrasi Marketing', 0, '2026-06-17 13:36:03', NULL, 'active', 0, 0, 1),
(2728, 188, '6100105', 'Biaya Operasional Marketing', 0, '2026-06-17 13:36:34', NULL, 'active', 0, 0, 1),
(2729, 188, '6100106', 'Beban Piutang Usaha Tak Tertagih', 0, '2026-06-17 13:36:52', NULL, 'active', 0, 0, 1),
(2730, 189, '6110101', 'Biaya Renovasi', 0, '2026-06-17 13:37:17', NULL, 'active', 0, 0, 1),
(2731, 189, '6110102', 'Biaya Listrik, Air dan Internet', 0, '2026-06-17 13:37:35', NULL, 'active', 0, 0, 1),
(2732, 189, '6110103', 'Biaya Transport', 0, '2026-06-17 13:37:56', NULL, 'active', 0, 0, 1),
(2733, 189, '6110104', 'Biaya Sewa Workshop', 0, '2026-06-17 13:38:13', NULL, 'active', 0, 0, 1),
(2734, 189, '6110105', 'Biaya Gaji Kepala Tukang', 0, '2026-06-17 13:38:34', NULL, 'active', 0, 0, 1),
(2735, 190, '7010101', 'Penjualan Aktiva', 0, '2026-06-17 13:39:14', NULL, 'active', 0, 0, 1),
(2736, 190, '7010102', 'Pendapatan Bunga', 0, '2026-06-17 13:39:32', NULL, 'active', 0, 0, 1),
(2737, 190, '7010103', 'Pendapatan dari Investasi', 0, '2026-06-17 13:39:58', NULL, 'active', 0, 0, 1),
(2738, 190, '7010104', 'Pendapatan Pengukuran', 0, '2026-06-17 13:40:16', NULL, 'active', 0, 0, 1),
(2739, 190, '7010105', 'Pendapatan Denda', 0, '2026-06-17 13:40:39', NULL, 'active', 0, 0, 1),
(2740, 190, '7010106', 'Pendapatan Lain-lain', 0, '2026-06-17 13:40:59', NULL, 'active', 0, 0, 1),
(2741, 142, '70201', 'Biaya Perpajakan', 0, '2026-06-17 13:42:02', NULL, 'active', 0, 0, 1),
(2742, 142, '7020101', 'Biaya PPh pasal 4 (2) Final', 0, '2026-06-17 13:42:20', NULL, 'active', 0, 0, 1),
(2743, 142, '7020102', 'Biaya Denda Pajak', 0, '2026-06-17 13:42:43', NULL, 'active', 0, 0, 1),
(2744, 142, '7020103', 'Biaya PPh Jasa Giro/Bunga', 0, '2026-06-17 13:43:30', NULL, 'active', 0, 0, 1),
(2745, 142, '7020104', 'Biaya PPH psl 25/29', 0, '2026-06-17 13:43:51', NULL, 'active', 0, 0, 1),
(2746, 142, '7020105', 'Biaya Denda Bukan Pajak', 0, '2026-06-17 13:44:13', NULL, 'active', 0, 0, 1),
(2747, 142, '7020106', 'Biaya Pajak', 0, '2026-06-17 13:45:33', NULL, 'active', 0, 0, 1),
(2748, 191, '7020201', 'Biaya Administrasi Bank', 0, '2026-06-17 13:45:57', '2026-06-17 13:47:09', 'active', 0, 0, 1),
(2749, 191, '7020202', 'Biaya Pengelolaan Tabungan/Giro', 0, '2026-06-17 13:46:17', '2026-06-17 13:47:28', 'active', 0, 0, 1),
(2750, 191, '7020203', 'Biaya Meterai', 0, '2026-06-17 13:46:36', '2026-06-17 13:47:52', 'active', 0, 0, 1),
(2751, 191, '7020204', 'Biaya Kliring ,RTGS, Transfer', 0, '2026-06-17 13:49:07', NULL, 'active', 0, 0, 1),
(2752, 191, '7020205', 'Biaya Administrasi Kartu Kredit', 0, '2026-06-17 13:49:27', NULL, 'active', 0, 0, 1),
(2753, 191, '7020206', 'Biaya Buku Cek/BG', 0, '2026-06-17 13:51:40', NULL, 'active', 0, 0, 1),
(2754, 191, '7020207', 'Biaya provisi pinjaman', 0, '2026-06-17 13:52:01', NULL, 'active', 0, 0, 1),
(2755, 191, '7020208', 'Biaya perubahan akte kredit', 0, '2026-06-17 13:52:24', NULL, 'active', 0, 0, 1),
(2756, 191, '7020209', 'Biaya Appraisal', 0, '2026-06-17 13:53:32', NULL, 'active', 0, 0, 1),
(2757, 193, '7020301', 'Biaya Bunga Pinjaman Bank', 0, '2026-06-17 13:54:04', NULL, 'active', 0, 0, 1),
(2758, 193, '7020302', 'Biaya Bunga Pinjaman kepada Pemegang Saham', 0, '2026-06-17 13:54:27', NULL, 'active', 0, 0, 1),
(2759, 193, '7020303', 'Biaya Bunga Leasing', 0, '2026-06-17 13:54:50', NULL, 'active', 0, 0, 1),
(2760, 193, '7020304', 'Biaya Bunga Investor', 0, '2026-06-17 13:55:19', NULL, 'active', 0, 0, 1),
(2761, 195, '7020401', 'Penukaran Uang', 0, '2026-06-17 14:00:10', NULL, 'active', 0, 0, 1),
(2762, 195, '7020402', 'Pendapatan Kurs', 0, '2026-06-17 14:00:28', NULL, 'active', 0, 0, 1),
(2763, 195, '7020403', 'Biaya Kurs', 0, '2026-06-17 14:01:09', NULL, 'active', 0, 0, 1),
(2764, 196, '7020501', 'Biaya Denda Vendor', 0, '2026-06-17 14:02:37', NULL, 'active', 0, 0, 1),
(2765, 196, '7020502', 'Biaya Denda Leasing', 0, '2026-06-17 14:03:10', NULL, 'active', 0, 0, 1),
(2766, 196, '7020503', 'Biaya Denda Bunga Pinjaman', 0, '2026-06-17 14:03:34', NULL, 'active', 0, 0, 1),
(2767, 197, '7020601', 'Biaya Maintenance Proyek', 0, '2026-06-17 14:03:59', NULL, 'active', 0, 0, 1),
(2768, 199, '7020701', 'Biaya Lainnya', 0, '2026-06-17 14:04:26', NULL, 'active', 0, 0, 1),
(2769, 133, '2010309', 'Hutang Pajak - PPh 4 (2)', 0, '2026-06-29 07:12:16', NULL, 'active', 0, 0, 1),
(2770, 139, '4010109', 'Pendapatan Tahun Lalu', 0, '2026-07-01 09:01:18', NULL, 'active', 0, 0, 1),
(2771, 139, '4099999', 'Pendapatan Penjualan Barang Jadi', 0, '2026-07-07 09:51:59', '2026-07-07 09:52:20', 'inactive', 0, 0, 1);

CREATE TABLE `account_category` (
  `id` int(11) NOT NULL,
  `code` varchar(255) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `type` varchar(255) NOT NULL,
  `sort` int(11) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `account_category` (`id`, `code`, `name`, `type`, `sort`, `status`, `created_at`, `updated_at`) VALUES
(26, '302', 'Laba Ditahan', 'Credit', 8, 'active', NULL, '2026-06-15 15:28:41'),
(116, '10101', 'Kas & Setara Kas', 'Debit', 1, 'active', NULL, '2026-06-15 15:39:10'),
(117, '10102', 'Bank', 'Debit', 1, 'active', NULL, '2026-06-15 14:31:10'),
(118, '1.03.00.00', 'Deposito Berjangka', 'Debit', 1, 'hidden', NULL, '2026-06-15 14:41:14'),
(119, '10103', 'Piutang Usaha', 'Debit', 1, 'active', NULL, '2026-06-15 14:31:37'),
(120, '10104', 'Piutang Non Usaha', 'Debit', 1, 'active', NULL, '2026-06-15 14:32:27'),
(121, '10105', 'Persediaan', 'Debit', 1, 'active', NULL, '2026-06-15 14:33:08'),
(122, '10108', 'Investasi Jangka Pendek', 'Debit', 1, 'active', NULL, '2026-06-15 14:40:22'),
(123, '10106', 'Biaya Dibayar Dimuka', 'Debit', 1, 'active', NULL, '2026-06-15 14:34:53'),
(124, '10107', 'Pajak Dibayar Dimuka', 'Debit', 1, 'active', NULL, '2026-06-15 14:37:32'),
(125, '10201', 'Tanah', 'Debit', 2, 'active', NULL, '2026-06-15 14:45:23'),
(126, '10202', 'Bangunan', 'Debit', 2, 'active', NULL, '2026-06-15 14:46:16'),
(127, '10203', 'Mesih & Peralatan', 'Debit', 2, 'active', NULL, '2026-06-15 14:46:47'),
(128, '10208', 'Aktiva Lain-lain', 'Debit', 3, 'active', NULL, '2026-06-29 09:39:14'),
(129, '10213', 'Biaya Pra Operasi', 'Debit', 3, 'active', NULL, '2026-06-15 14:59:03'),
(130, '1.90.02.00', 'Piutang Kepada Pihak Istimewa', 'Debit', 3, 'hidden', NULL, '2026-06-24 09:39:41'),
(131, '20101', 'Hutang Usaha', 'Credit', 4, 'active', NULL, '2026-06-15 15:04:58'),
(132, '20102', 'Hutang Non Usaha', 'Credit', 4, 'active', NULL, '2026-06-15 15:12:49'),
(133, '20103', 'Hutang Pajak', 'Credit', 4, 'active', NULL, '2026-06-15 15:13:32'),
(134, '20201', 'Hutang Jangka Panjang', 'Credit', 5, 'active', NULL, '2026-06-15 15:16:59'),
(135, '20104', 'Biaya Yang Masih Harus Dibayar (Accrual Expenses)', 'Credit', 4, 'active', NULL, '2026-06-15 15:19:47'),
(136, '20105', 'Pendapatan Diterima Dimuka', 'Credit', 4, 'active', NULL, '2026-06-29 09:36:47'),
(137, '20106', 'Hutang Lancar Lainnya', 'Credit', 4, 'active', NULL, '2026-06-29 09:37:39'),
(138, '301', 'Modal Disetor', 'Credit', 6, 'active', NULL, '2026-06-15 16:37:45'),
(139, '401', 'Pendapatan Usaha', 'Credit', 19, 'active', NULL, '2026-06-15 15:32:47'),
(140, '500', 'Harga Pokok Penjualan', 'Debit', 24, 'active', NULL, '2026-06-15 15:33:25'),
(141, '601', 'Beban Karyawan', 'Debit', 21, 'active', NULL, '2026-06-15 15:35:16'),
(142, '702', 'Biaya Lain-Lain', 'Debit', 22, 'active', NULL, '2026-06-15 16:12:06'),
(143, '8.01.00.00', 'Beban Administrasi & Umum', 'Debit', 21, 'hidden', NULL, '2026-06-24 09:39:55'),
(144, '10.00.00.00', 'Beban Lain-lain', 'Debit', 22, 'hidden', NULL, '2026-06-24 09:39:46'),
(145, '9.00.00.00', 'Penghasilan Lain-lain', 'Credit', 20, 'hidden', NULL, '2026-06-24 09:40:03'),
(147, '1.02.00.01', 'Bank Central Asia (768)', 'Debit', 1, 'hidden', '2025-02-25 15:55:36', '2026-06-15 14:40:54'),
(148, '1.02.00.03', 'Bank Central Asia (367) BEARACT ', 'Debit', 1, 'hidden', '2025-02-25 15:56:17', '2026-06-15 14:41:06'),
(149, '1.02.00.02', 'Bank Central Asia (558)', 'Debit', 1, 'hidden', '2025-02-25 15:57:51', '2026-06-15 14:41:00'),
(150, '10.00.00.00', 'Asset Sementara', 'Debit', 3, 'hidden', '2025-07-03 06:20:01', '2026-06-15 15:00:25'),
(151, '9.01.00.00', 'HPP Bearact', 'Debit', 24, 'hidden', '2025-07-04 10:05:30', '2026-06-15 15:33:55'),
(159, '1010102', 'Ayat Silang', 'Debit', 1, 'hidden', '2026-06-15 14:24:25', '2026-06-15 14:30:33'),
(160, '1010198', 'Kas Kecil Internal', 'Debit', 1, 'hidden', '2026-06-15 14:26:38', '2026-06-15 14:30:39'),
(161, '1010199', 'Kas Internal', 'Debit', 1, 'hidden', '2026-06-15 14:27:08', '2026-06-15 14:30:45'),
(162, '10204', 'Furniture', 'Debit', 2, 'active', '2026-06-15 14:48:44', NULL),
(163, '10205', 'Inventaris Kantor', 'Debit', 2, 'active', '2026-06-15 14:49:16', NULL),
(164, '10206', 'Komputer', 'Debit', 2, 'active', '2026-06-15 14:49:56', NULL),
(165, '10206', 'Komputer', 'Debit', 2, 'hidden', '2026-06-15 14:49:56', '2026-06-15 14:50:57'),
(166, '10206', 'Komputer', 'Debit', 2, 'hidden', '2026-06-15 14:49:56', '2026-06-15 14:51:03'),
(167, '10206', 'Komputer', 'Debit', 2, 'hidden', '2026-06-15 14:49:56', '2026-06-15 14:51:10'),
(168, '10207', 'Kendaraan', 'Debit', 2, 'active', '2026-06-15 14:51:29', NULL),
(169, '10209', 'Sistem-sistem', 'Debit', 2, 'active', '2026-06-15 14:53:06', NULL),
(170, '10210', 'Sewa Jangka Panjang', 'Debit', 2, 'active', '2026-06-15 14:54:44', NULL),
(171, '10210', 'Sewa Jangka Panjang', 'Debit', 2, 'hidden', '2026-06-15 14:54:44', '2026-06-15 14:54:56'),
(172, '10210', 'Sewa Jangka Panjang', 'Debit', 2, 'hidden', '2026-06-15 14:54:44', '2026-06-15 14:55:02'),
(173, '10211', 'Aset Sewa Hak Guna Usaha', 'Debit', 2, 'active', '2026-06-15 14:56:15', NULL),
(174, '10212', 'Investasi Jangka Panjang', 'Debit', 2, 'active', '2026-06-15 14:56:42', NULL),
(175, '303', 'Laba Tahun Berjalan', 'Credit', 8, 'active', '2026-06-15 15:26:10', NULL),
(176, '304', 'Prive', 'Credit', 6, 'active', '2026-06-15 15:30:06', '2026-06-15 15:31:15'),
(177, '305', 'Dividen', 'Credit', 8, 'active', '2026-06-15 15:32:20', NULL),
(178, '602', 'Beban Perkantoran & Layanan Umum', 'Debit', 21, 'active', '2026-06-15 15:38:02', NULL),
(179, '603', 'Beban Energi, Komunikasi, dan Akomodasi', 'Debit', 21, 'active', '2026-06-15 16:02:23', NULL),
(180, '604', 'Beban Pemeliharaan dan Sewa', 'Debit', 21, 'active', '2026-06-15 16:02:58', NULL),
(181, '604', 'Beban Pemeliharaan dan Sewa', 'Debit', 21, 'hidden', '2026-06-15 16:02:58', '2026-06-15 16:03:16'),
(182, '604', 'Beban Pemeliharaan dan Sewa', 'Debit', 21, 'hidden', '2026-06-15 16:02:58', '2026-06-15 16:03:09'),
(183, '605', 'Beban Diklat dan Litbang', 'Debit', 21, 'active', '2026-06-15 16:03:43', NULL),
(184, '606', 'Beban Rumah Tangga dan Rapat', 'Debit', 21, 'active', '2026-06-15 16:04:10', NULL),
(185, '607', 'Beban Pajak dan Asuransi', 'Debit', 21, 'active', '2026-06-15 16:04:41', NULL),
(186, '608', 'Beban Penyusutan dan Amortisasi', 'Debit', 21, 'active', '2026-06-15 16:05:29', NULL),
(187, '609', 'Beban Jasa Konsultan', 'Debit', 21, 'active', '2026-06-15 16:06:04', NULL),
(188, '610', 'Biaya Marketing & Penjualan', 'Debit', 21, 'active', '2026-06-15 16:06:27', NULL),
(189, '611', 'Biaya Wokrhsop', 'Debit', 21, 'active', '2026-06-15 16:06:50', NULL),
(190, '701', 'Pendapatan Lain - Lain', 'Credit', 20, 'active', '2026-06-15 16:07:21', NULL),
(191, '70202', 'Biaya Bank', 'Debit', 22, 'active', '2026-06-15 16:13:33', NULL),
(192, '70202', 'Biaya Bank', 'Debit', 22, 'hidden', '2026-06-15 16:14:06', '2026-06-15 16:14:31'),
(193, '70203', 'Biaya Bunga Pinjaman', 'Debit', 22, 'active', '2026-06-15 16:15:19', NULL),
(194, '70203', 'Biaya Bunga Pinjaman', 'Debit', 22, 'hidden', '2026-06-15 16:19:41', '2026-06-15 16:20:00'),
(195, '70204', 'Currency', 'Debit', 22, 'active', '2026-06-15 16:21:30', NULL),
(196, '70205', 'Biaya Denda', 'Debit', 22, 'active', '2026-06-15 16:21:54', NULL),
(197, '70206', 'Biaya Maintenance Proyek', 'Debit', 3, 'active', '2026-06-15 16:23:03', NULL),
(198, '70206', 'Biaya Maintenance Proyek', 'Debit', 22, 'hidden', '2026-06-15 16:25:00', '2026-06-15 16:25:48'),
(199, '70207', 'Biaya Lainnya', 'Debit', 22, 'active', '2026-06-15 16:31:27', NULL);

CREATE TABLE `account_sort` (
  `id` int(11) NOT NULL,
  `name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `account_sort` (`id`, `name`) VALUES
(1, 'Aset Lancar'),
(2, 'Aset Tidak Lancar'),
(3, 'Aset Lain-lain'),
(4, 'Liabilitas Jangka Pendek'),
(5, 'Liabilitas Jangka Panjang'),
(6, 'Modal Saham'),
(7, 'Modal Tambahan'),
(8, 'Saldo Laba'),
(11, 'Cadangan'),
(19, 'Pendapatan Usaha'),
(20, 'Pendapatan Lain-Lain'),
(21, 'Beban Usaha'),
(22, 'Beban Lain-Lain'),
(24, 'HPP');

CREATE TABLE `announcement` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_user` varchar(255) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `content` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `bobot` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `id_expanses_detail` varchar(255) DEFAULT NULL,
  `date` date DEFAULT NULL,
  `bobot` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `bobot_detail` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_bobot` varchar(255) DEFAULT NULL,
  `id_plan` varchar(255) DEFAULT NULL,
  `id_plan_detail` varchar(255) DEFAULT NULL,
  `id_plan_additional` varchar(255) DEFAULT NULL,
  `id_plan_additional_detail` varchar(255) DEFAULT NULL,
  `kumulatif` double DEFAULT NULL,
  `week` varchar(255) DEFAULT NULL,
  `date` varchar(255) DEFAULT NULL,
  `desimal_detail` double DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `budget` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_plan` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `progress` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `budget_additional` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_plan` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `progress` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `budget_additional_detail` (
  `id` int(11) NOT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `goods` longtext DEFAULT NULL,
  `type` varchar(25) DEFAULT NULL,
  `vendor` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `material` double DEFAULT NULL,
  `upah` double DEFAULT NULL,
  `matupah` double DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `budget_detail` (
  `id` int(11) NOT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `goods` text DEFAULT NULL,
  `type` varchar(25) DEFAULT NULL,
  `vendor` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `material` double DEFAULT NULL,
  `upah` double DEFAULT NULL,
  `matupah` double DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `category` (
  `id` int(11) NOT NULL,
  `category_name` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `classification` (
  `id` int(11) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `status` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `classification` (`id`, `name`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Gedung', 0, '2025-01-30 19:11:38', '2025-01-30 19:36:36'),
(2, 'Perumahan', 0, '2025-01-30 19:11:38', NULL),
(13, 'Pekerjaan Interior', 1, '2025-02-06 15:01:36', NULL),
(16, 'Pertokoan ', 0, '2025-02-20 10:38:35', NULL),
(17, 'Interior', 0, '2025-02-25 10:45:41', NULL),
(18, 'Hiburan', 0, '2025-02-25 10:45:50', NULL),
(19, 'Pengadaan ', 0, '2025-02-25 10:45:57', NULL),
(20, 'Desain Interior', 0, '2025-05-25 14:17:18', NULL),
(21, 'Pemodalan', 0, '2025-06-25 12:00:43', NULL);

CREATE TABLE `company` (
  `id` int(11) NOT NULL,
  `company_name` varchar(255) DEFAULT NULL,
  `company_phone` varchar(255) DEFAULT NULL,
  `company_email` varchar(255) DEFAULT NULL,
  `company_address` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `company` (`id`, `company_name`, `company_phone`, `company_email`, `company_address`, `status`, `created_at`, `updated_at`) VALUES
(1, 'PT. Subcon', '081256318986', 'admin@subcon.com', 'Bogor', '0', '2026-03-26 16:14:32', '2026-03-26 16:15:29'),
(2, 'PT Accountant', '02198736681', 'admin@accountant.id', 'Jakarta Barat', '0', '2026-03-27 11:01:53', NULL);

CREATE TABLE `debt` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_jurnal` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `noref` varchar(255) DEFAULT NULL,
  `desc` text DEFAULT NULL,
  `method` varchar(255) DEFAULT NULL,
  `form` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `debt_detail` (
  `id` int(11) NOT NULL,
  `id_debt` varchar(255) DEFAULT NULL,
  `matnon` varchar(255) DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `debit` double DEFAULT NULL,
  `credit` double DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `journal_head` varchar(255) DEFAULT NULL,
  `level` varchar(255) DEFAULT NULL,
  `beginning_balance` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `dm_Company` (
  `id` int(11) NOT NULL,
  `id_cp` int(11) DEFAULT NULL,
  `name` text DEFAULT NULL,
  `branch` text DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `valid_until` date DEFAULT NULL,
  `status` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `dm_typeTrx` (
  `id` int(11) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `prefix` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `dm_typeTrx` (`id`, `name`, `prefix`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Rencana Anggaran Biaya', 'RAB', '1', '2026-05-21 11:08:50', NULL),
(2, 'Rencana Anggaran Pelaksanaan', 'RAP', '1', '2026-05-21 11:12:57', NULL),
(3, 'Pendapatan', 'INC', '1', '2026-05-21 11:56:10', NULL),
(4, 'Pengeluaran', 'EXP', '1', '2026-05-21 11:56:10', NULL),
(5, 'Pembayaran Pendapatan', 'PEM-INC', '1', '2026-05-21 11:56:10', NULL),
(6, 'Pembayaran Pengeluaran', 'PEM-EXP', '1', '2026-05-21 11:56:10', NULL);

CREATE TABLE `document` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `upload_by` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `employee` (
  `id` int(11) NOT NULL,
  `id_user` varchar(255) DEFAULT NULL,
  `nik` varchar(255) DEFAULT NULL,
  `nama` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `phone_number` varchar(255) DEFAULT NULL,
  `company` varchar(255) DEFAULT NULL,
  `image` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` varchar(255) DEFAULT NULL,
  `updated_at` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `expanses` (
  `id` int(11) NOT NULL,
  `id_jurnal` varchar(255) DEFAULT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `id_po_wo` varchar(255) DEFAULT NULL,
  `account_tax` varchar(255) DEFAULT NULL,
  `account_taxPPh` varchar(255) DEFAULT NULL,
  `account_discount` varchar(255) DEFAULT NULL,
  `num_purchase` varchar(255) DEFAULT NULL,
  `noref` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `vendor` varchar(255) DEFAULT NULL,
  `pic` varchar(255) DEFAULT NULL,
  `desc` varchar(255) DEFAULT NULL,
  `method` varchar(255) DEFAULT NULL,
  `tax` varchar(255) DEFAULT NULL,
  `taxPPh` varchar(255) DEFAULT NULL,
  `diskon` double DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `pettycash` varchar(255) DEFAULT NULL,
  `previous_status` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `reason_revision` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `expanses_detail` (
  `id` int(11) NOT NULL,
  `id_expanses` varchar(255) DEFAULT NULL,
  `matnon` varchar(255) DEFAULT NULL,
  `item` text DEFAULT NULL,
  `measure` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `price` double DEFAULT NULL,
  `discount` double DEFAULT NULL,
  `tax` double DEFAULT NULL,
  `disqty` double DEFAULT NULL,
  `taxqty` double DEFAULT NULL,
  `taxPPh` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `file` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `title` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `url` longtext DEFAULT NULL,
  `upload_by` varchar(255) DEFAULT NULL,
  `menu` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `gallery` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `upload_by` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `income` (
  `id` int(11) NOT NULL,
  `id_jurnal` varchar(255) DEFAULT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `account_tax` varchar(255) DEFAULT NULL,
  `account_taxPPh` varchar(255) DEFAULT NULL,
  `noref` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `desc` varchar(255) DEFAULT NULL,
  `method` varchar(255) DEFAULT NULL,
  `tax` varchar(255) DEFAULT NULL,
  `taxPPh` varchar(255) DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `reason_revision` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `income_detail` (
  `id` int(11) NOT NULL,
  `id_income` varchar(255) DEFAULT NULL,
  `price` double DEFAULT NULL,
  `tax` varchar(255) DEFAULT NULL,
  `taxPPh` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `jurnal` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `noref` varchar(255) DEFAULT NULL,
  `desc` text DEFAULT NULL,
  `method` varchar(255) DEFAULT NULL,
  `form` varchar(255) DEFAULT NULL,
  `file` text DEFAULT NULL,
  `pettycash` varchar(255) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `jurnal_detail` (
  `id` int(11) NOT NULL,
  `id_jurnal` varchar(255) DEFAULT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_expanses_detail` varchar(255) DEFAULT NULL,
  `matnon` varchar(255) DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `debit` double DEFAULT NULL,
  `credit` text DEFAULT NULL,
  `disqty` double DEFAULT NULL,
  `taxqty` double DEFAULT NULL,
  `description` text DEFAULT NULL,
  `journal_head` varchar(255) DEFAULT NULL,
  `level` varchar(255) DEFAULT NULL,
  `beginning_balance` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `matrix` (
  `id` int(11) NOT NULL,
  `id_company` int(11) DEFAULT NULL,
  `pengguna` text DEFAULT NULL,
  `status` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `matrix_detail` (
  `id` int(11) NOT NULL,
  `id_detail` int(11) DEFAULT NULL,
  `level` text DEFAULT NULL,
  `pembuat_data` text DEFAULT NULL,
  `persetujuan` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `matrix_level` (
  `id` int(11) NOT NULL,
  `id_company` varchar(255) DEFAULT NULL,
  `level` text DEFAULT NULL,
  `status` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `measure` (
  `id` int(11) NOT NULL,
  `measure_name` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `measure` (`id`, `measure_name`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Raw Material', '1', '2024-12-05 11:33:21', '2024-12-05 14:21:06'),
(2, 'Material', '1', '2024-12-05 11:33:21', '2024-12-05 14:21:03'),
(3, 'Activity', '1', '2024-12-05 11:33:21', '2024-12-05 14:20:55'),
(4, 'Man Power', '1', '2024-12-05 11:33:21', '2025-01-30 21:03:52'),
(5, 'btg', '0', '2024-12-05 14:20:11', NULL),
(6, 'sak', '0', '2024-12-05 14:20:11', NULL),
(7, 'pcs', '0', '2024-12-05 14:20:12', NULL),
(8, 'Rombongan', '0', '2024-12-05 16:04:53', NULL),
(9, 'Orang', '0', '2024-12-05 16:04:53', NULL),
(10, 'Unit', '0', '2025-01-13 12:45:29', NULL),
(11, 'ls', '0', '2025-01-13 12:45:29', NULL),
(14, 'lbr', '0', '2025-02-25 11:29:57', NULL),
(15, 'pcs', '1', '2025-02-25 11:30:05', '2025-03-12 04:44:12'),
(16, 'psg', '0', '2025-02-25 11:30:25', NULL),
(17, 'dus', '0', '2025-02-25 11:30:40', NULL),
(18, 'blik', '1', '2025-02-25 11:30:47', '2025-08-06 12:09:22'),
(19, 'bh', '1', '2025-02-25 11:30:57', '2026-03-17 09:51:37'),
(20, 'm2', '0', '2025-03-07 03:58:29', NULL),
(21, 'm1', '0', '2025-03-07 03:58:38', NULL),
(22, 'm', '0', '2025-03-07 06:17:40', NULL),
(23, 'gln', '0', '2025-03-07 07:00:32', NULL),
(24, 'Peil', '0', '2025-03-07 07:00:39', NULL),
(25, 'kg', '0', '2025-03-07 07:06:59', NULL),
(26, 'ltr', '0', '2025-03-07 07:11:06', NULL),
(27, 'kjg', '0', '2025-03-14 08:30:48', NULL),
(28, 'rit', '0', '2025-03-14 08:30:56', NULL),
(29, 'Set', '0', '2025-03-14 08:31:01', NULL),
(30, 'roll', '0', '2025-04-15 15:43:24', NULL),
(31, 'San-Ei', '1', '2025-04-15 15:56:33', '2025-04-15 16:03:22'),
(32, 'btl', '0', '2025-04-28 16:00:11', NULL),
(33, 'Tank', '0', '2025-05-06 17:04:26', NULL),
(34, 'klg', '0', '2025-05-08 10:52:29', NULL),
(35, 'Ikat', '0', '2025-05-08 10:57:40', NULL),
(36, 'lmbr', '0', '2025-05-08 10:57:48', NULL),
(37, 'Pax', '0', '2025-05-08 10:57:54', NULL),
(38, 'titik', '0', '2025-05-08 13:51:02', NULL),
(39, 'karung', '0', '2025-05-14 16:40:24', NULL),
(40, 'm3', '0', '2025-05-19 14:19:43', NULL),
(41, 'Engkel', '0', '2025-06-09 12:18:23', NULL),
(42, 'bks', '0', '2025-07-07 11:18:38', NULL),
(43, 'Blek', '0', '2025-08-06 12:09:56', NULL),
(44, 'Pasang', '1', '2025-08-06 12:09:56', '2025-08-06 12:10:12'),
(45, 'krg', '0', '2025-09-17 11:28:31', NULL),
(46, 'drgn', '0', '2025-10-31 15:00:40', NULL),
(47, 'Kol', '0', '2025-11-05 16:01:23', NULL),
(48, 'tabung', '0', '2025-11-10 10:21:06', NULL),
(49, 'Porsi', '0', '2025-11-12 16:33:13', NULL),
(50, 'Dam', '0', '2025-12-15 17:49:47', NULL),
(51, '-', '0', '2026-03-31 11:06:29', NULL);

CREATE TABLE `notification` (
  `id` int(11) NOT NULL,
  `user` varchar(255) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `form` varchar(255) DEFAULT NULL,
  `url` varchar(255) DEFAULT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `payment` (
  `id` int(11) NOT NULL,
  `id_user` int(11) DEFAULT NULL,
  `id_company` varchar(255) DEFAULT NULL,
  `id_trx` int(11) DEFAULT NULL,
  `id_materi` int(11) DEFAULT NULL,
  `id_pelatihan` int(11) DEFAULT NULL,
  `noref` varchar(255) DEFAULT NULL,
  `date_buy` date DEFAULT NULL,
  `month` varchar(11) DEFAULT NULL,
  `exp_subs` date DEFAULT NULL,
  `nominal` varchar(255) DEFAULT NULL,
  `fee` varchar(255) DEFAULT NULL,
  `method` varchar(255) DEFAULT NULL,
  `bank` varchar(255) DEFAULT NULL,
  `va` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `plan` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `plan_name` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `progress` varchar(255) DEFAULT NULL,
  `discount` double DEFAULT NULL,
  `tax` varchar(255) DEFAULT NULL,
  `tax_pph` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `plan_additional` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `plan_name` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `progress` varchar(255) DEFAULT NULL,
  `discount` double DEFAULT NULL,
  `tax` varchar(255) DEFAULT NULL,
  `tax_pph` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `approved_by2` varchar(255) DEFAULT NULL,
  `approved_by3` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `plan_additional_detail` (
  `id` int(11) NOT NULL,
  `id_plan` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `goods` longtext DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `vendor` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `material` double DEFAULT NULL,
  `upah` double DEFAULT NULL,
  `matupah` double DEFAULT NULL,
  `progress_detail` double DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `plan_detail` (
  `id` int(11) NOT NULL,
  `id_plan` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `goods` text DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `vendor` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `material` double DEFAULT NULL,
  `upah` double DEFAULT NULL,
  `matupah` double DEFAULT NULL,
  `progress_detail` double DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `position` (
  `id` int(11) NOT NULL,
  `nama` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `position` (`id`, `nama`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Finance', NULL, NULL, NULL),
(3, 'Project Manager', NULL, NULL, NULL),
(4, 'Admin\r\n', NULL, NULL, NULL),
(5, 'Direksi', NULL, NULL, NULL);

CREATE TABLE `po_wo` (
  `id` int(11) NOT NULL,
  `id_jurnal` varchar(255) DEFAULT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `po_wo` varchar(255) DEFAULT NULL,
  `num_purchase` varchar(255) DEFAULT NULL,
  `num_wo` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `vendor` varchar(255) DEFAULT NULL,
  `pic` varchar(255) DEFAULT NULL,
  `delivery_date` date DEFAULT NULL,
  `receiver` varchar(255) DEFAULT NULL,
  `receiver_number` varchar(255) DEFAULT NULL,
  `diskon` double DEFAULT NULL,
  `tax` varchar(255) DEFAULT NULL,
  `delivery_destination` text DEFAULT NULL,
  `terms_payment` text DEFAULT NULL,
  `note` text DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `previous_status` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `reason_revision` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `po_wo_detail` (
  `id` int(11) NOT NULL,
  `id_po_wo` varchar(255) DEFAULT NULL,
  `item` text DEFAULT NULL,
  `category` varchar(255) DEFAULT NULL,
  `measure` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `price` double DEFAULT NULL,
  `discount` double DEFAULT NULL,
  `tax` double DEFAULT NULL,
  `disqty` double DEFAULT NULL,
  `taxqty` double DEFAULT NULL,
  `description` text DEFAULT NULL,
  `akun` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `progress_rencana` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_bobot` varchar(255) DEFAULT NULL,
  `id_plan` varchar(255) DEFAULT NULL,
  `id_plan_detail` varchar(255) DEFAULT NULL,
  `id_plan_additional` varchar(255) DEFAULT NULL,
  `id_plan_additional_detail` varchar(255) DEFAULT NULL,
  `week` varchar(255) DEFAULT NULL,
  `date` varchar(255) DEFAULT NULL,
  `bobot` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `project` (
  `id` int(11) NOT NULL,
  `id_jurnal` varchar(255) DEFAULT NULL,
  `project_name` varchar(255) DEFAULT NULL,
  `spk_number` text DEFAULT NULL,
  `project_value` varchar(255) DEFAULT NULL,
  `classification` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `project_category` varchar(255) DEFAULT NULL,
  `project_address` varchar(255) DEFAULT NULL,
  `lat` text DEFAULT NULL,
  `log` text DEFAULT NULL,
  `file` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `project_member` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `employee` varchar(255) DEFAULT NULL,
  `position` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `project_report` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_request_item` varchar(255) DEFAULT NULL,
  `date` date DEFAULT NULL,
  `sunny1` varchar(255) DEFAULT NULL,
  `sunny2` varchar(255) DEFAULT NULL,
  `cloudy1` varchar(255) DEFAULT NULL,
  `cloudy2` varchar(255) DEFAULT NULL,
  `drizzle1` varchar(255) DEFAULT NULL,
  `drizzle2` varchar(255) DEFAULT NULL,
  `rain1` varchar(255) DEFAULT NULL,
  `rain2` varchar(255) DEFAULT NULL,
  `morning1` varchar(255) DEFAULT NULL,
  `morning2` varchar(255) DEFAULT NULL,
  `night1` varchar(255) DEFAULT NULL,
  `night2` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `file` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `project_report_material` (
  `id` int(11) NOT NULL,
  `id_project_report` varchar(255) DEFAULT NULL,
  `material_desc` text DEFAULT NULL,
  `material_qty` varchar(255) DEFAULT NULL,
  `material_measure` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `project_report_member` (
  `id` int(11) NOT NULL,
  `id_project_report` varchar(255) DEFAULT NULL,
  `member_desc` text DEFAULT NULL,
  `member_qty` varchar(255) DEFAULT NULL,
  `member_measure` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `project_report_work` (
  `id` int(11) NOT NULL,
  `id_project_report` varchar(255) DEFAULT NULL,
  `work` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `realization` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_budget` varchar(255) DEFAULT NULL,
  `date` date DEFAULT NULL,
  `progress` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `realization_detail` (
  `id` int(11) NOT NULL,
  `id_realization` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `matjas` varchar(255) DEFAULT NULL,
  `item` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `qty` double DEFAULT NULL,
  `measure` varchar(255) DEFAULT NULL,
  `material` double DEFAULT NULL,
  `upah` double DEFAULT NULL,
  `diskon_material` double DEFAULT NULL,
  `diskon_upah` double DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `request_item` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_report` varchar(255) DEFAULT NULL,
  `no_po` varchar(255) NOT NULL,
  `date` date DEFAULT NULL,
  `note` text DEFAULT NULL,
  `previous_status` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `reason_reject` text DEFAULT NULL,
  `reason_revision` text DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `approved_by` varchar(255) DEFAULT NULL,
  `rejected_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `request_item_detail` (
  `id` int(11) NOT NULL,
  `id_request_item` varchar(255) DEFAULT NULL,
  `id_detail` varchar(255) DEFAULT NULL,
  `item` text DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `merk` varchar(255) DEFAULT NULL,
  `qty` varchar(255) DEFAULT NULL,
  `sat` varchar(255) DEFAULT NULL,
  `supplier` varchar(255) DEFAULT NULL,
  `item_pekerjaan` text DEFAULT NULL,
  `date` varchar(255) DEFAULT NULL,
  `delivery_destination` varchar(255) DEFAULT NULL,
  `note` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `session` (
  `id` int(20) NOT NULL,
  `id_user` int(20) DEFAULT NULL,
  `longtitude` varchar(255) DEFAULT NULL,
  `altitude` varchar(255) DEFAULT NULL,
  `ip` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `site_instruction` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `no_spk` varchar(255) DEFAULT NULL,
  `lampiran` varchar(255) DEFAULT NULL,
  `jenis` varchar(255) DEFAULT NULL,
  `note` varchar(255) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `site_instruction_detail` (
  `id` int(11) NOT NULL,
  `id_site_instruction` varchar(255) DEFAULT NULL,
  `jenis_pekerjaan` varchar(255) DEFAULT NULL,
  `uraian_pekerjaan` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `tahun_ditutup` (
  `id` int(11) NOT NULL,
  `year` year(4) NOT NULL,
  `status` int(11) NOT NULL,
  `status_form` varchar(50) DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `tax` (
  `id` int(11) NOT NULL,
  `type` varchar(255) DEFAULT NULL,
  `nama` varchar(255) DEFAULT NULL,
  `nominal` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `tax` (`id`, `type`, `nama`, `nominal`, `status`, `created_at`, `updated_at`) VALUES
(9, 'ppn', 'Tax 11%', '11.00', '0', '2026-03-27 10:39:09', '2026-05-11 13:17:34'),
(10, 'ppn', 'No Tax', ' 0.00', '0', '2026-03-31 11:10:32', '2026-05-11 13:17:34'),
(11, 'ppn', 'Tax 10%', '10.00', '0', '2026-04-07 14:38:44', '2026-05-11 13:17:34'),
(12, 'ppn', 'Tax 12%', '12.00', '0', '2026-04-07 15:02:18', '2026-05-11 13:17:34'),
(13, 'ppn', 'Tax 13%', '13.00', '0', '2026-04-07 15:02:18', '2026-05-11 13:17:34'),
(16, 'ppn', 'Tax 14%', '14.00', '0', '2026-05-11 13:19:58', NULL),
(18, 'pph', 'Pph 21', '5.00', '0', '2026-05-11 13:23:13', '2026-05-12 13:44:40'),
(19, 'pph', 'Pph 23', '2.00', '0', '2026-05-11 13:32:05', '2026-05-12 13:44:40'),
(20, 'pph', 'No Tax', '0.00', '0', '2026-05-18 10:37:33', NULL);

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `position` varchar(255) DEFAULT NULL,
  `level` enum('direksi','pm','user','finance','warehouse','manager') DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `status_login` varchar(255) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `ttd` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `users_log` (
  `id` int(11) NOT NULL,
  `id_user` int(11) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `vendor` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `vendor_name` varchar(255) DEFAULT NULL,
  `pic` text DEFAULT NULL,
  `no_telp` varchar(255) DEFAULT NULL,
  `bank` varchar(255) DEFAULT NULL,
  `account_name` varchar(255) DEFAULT NULL,
  `no_rek` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` varchar(255) DEFAULT NULL,
  `updated_at` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `vendor` (`id`, `id_project`, `vendor_name`, `pic`, `no_telp`, `bank`, `account_name`, `no_rek`, `email`, `address`, `status`, `created_at`, `updated_at`) VALUES
(1, NULL, 'PT CEMENTINDO', NULL, NULL, NULL, NULL, NULL, NULL, ' Tangerang', '0', '2026-03-27 10:41:47', NULL),
(2, NULL, 'NO VENDOR', NULL, NULL, NULL, NULL, NULL, NULL, 'Not Found Address', '0', '2026-03-31 11:10:22', NULL);

CREATE TABLE `vendor_detail` (
  `id` int(11) NOT NULL,
  `id_vendor` varchar(255) DEFAULT NULL,
  `pic` varchar(255) DEFAULT NULL,
  `phone_number` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `bank` varchar(255) DEFAULT NULL,
  `account_name` varchar(255) DEFAULT NULL,
  `account_number` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `vendor_detail` (`id`, `id_vendor`, `pic`, `phone_number`, `email`, `bank`, `account_name`, `account_number`, `status`, `created_at`, `updated_at`) VALUES
(1, '1', 'Catur', '08918364916', 'catur@gmail.com', 'KEB HANA', 'Catur', '2291863787', '0', '2026-03-27 10:45:00', '2026-03-27 10:56:08');

CREATE TABLE `warehouse` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `id_purchase` varchar(255) DEFAULT NULL,
  `id_expanses` varchar(255) DEFAULT NULL,
  `item` text DEFAULT NULL,
  `category` varchar(255) DEFAULT NULL,
  `measure` varchar(255) DEFAULT NULL,
  `qty` varchar(255) DEFAULT NULL,
  `price` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `warehouse_log` (
  `id` int(11) NOT NULL,
  `id_purchase` varchar(255) DEFAULT NULL,
  `id_realization` varchar(255) DEFAULT NULL,
  `id_warehouse` varchar(255) DEFAULT NULL,
  `id_warehouseUse` varchar(255) DEFAULT NULL,
  `id_expanses` varchar(255) DEFAULT NULL,
  `qty` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

CREATE TABLE `warehouse_use` (
  `id` int(11) NOT NULL,
  `id_project` varchar(255) DEFAULT NULL,
  `tgl` date DEFAULT NULL,
  `description` text DEFAULT NULL,
  `file` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

ALTER TABLE `accounts`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `account_category`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `account_sort`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `announcement`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `bobot`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `bobot_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `budget`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `budget_additional`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `budget_additional_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `budget_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `category`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `classification`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `company`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `debt`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `debt_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `dm_Company`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `dm_typeTrx`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `document`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `employee`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `expanses`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `expanses_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `file`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `gallery`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `income`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `income_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `jurnal`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `jurnal_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `matrix`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `matrix_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `matrix_level`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `measure`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `notification`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `payment`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `plan`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `plan_additional`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `plan_additional_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `plan_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `position`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `po_wo`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `po_wo_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `progress_rencana`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `project`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `project_member`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `project_report`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `project_report_material`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `project_report_member`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `project_report_work`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `realization`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `realization_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `request_item`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `request_item_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `session`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `site_instruction`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `site_instruction_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `tahun_ditutup`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `tax`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `users_log`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `vendor`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `vendor_detail`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `warehouse`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `warehouse_log`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `warehouse_use`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `accounts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2772;

ALTER TABLE `account_category`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=200;

ALTER TABLE `account_sort`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

ALTER TABLE `announcement`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `bobot`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `bobot_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

ALTER TABLE `budget`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

ALTER TABLE `budget_additional`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `budget_additional_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `budget_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

ALTER TABLE `category`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

ALTER TABLE `classification`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

ALTER TABLE `company`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `debt`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `debt_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `dm_Company`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `dm_typeTrx`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `document`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `employee`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `expanses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

ALTER TABLE `expanses_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

ALTER TABLE `file`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

ALTER TABLE `gallery`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `income`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `income_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `jurnal`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=197;

ALTER TABLE `jurnal_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=375;

ALTER TABLE `matrix`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

ALTER TABLE `matrix_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=121;

ALTER TABLE `matrix_level`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

ALTER TABLE `measure`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

ALTER TABLE `notification`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=78;

ALTER TABLE `payment`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `plan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

ALTER TABLE `plan_additional`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `plan_additional_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `plan_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

ALTER TABLE `position`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `po_wo`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `po_wo_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

ALTER TABLE `progress_rencana`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

ALTER TABLE `project`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `project_member`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `project_report`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `project_report_material`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `project_report_member`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `project_report_work`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `realization`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `realization_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `request_item`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `request_item_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

ALTER TABLE `session`
  MODIFY `id` int(20) NOT NULL AUTO_INCREMENT;

ALTER TABLE `site_instruction`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `site_instruction_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

ALTER TABLE `tahun_ditutup`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `tax`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `users_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `vendor`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `vendor_detail`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `warehouse`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

ALTER TABLE `warehouse_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

ALTER TABLE `warehouse_use`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
COMMIT;
