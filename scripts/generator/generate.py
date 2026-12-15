import os, random, time, itertools
from datetime import datetime, timedelta
import bcrypt, mysql.connector
from faker import Faker

fake = Faker("id_ID"); random.seed(42); Faker.seed(42)
N_PROD, N_PEL, N_SEWA, BATCH = 3000, 5000, 1_000_000, 5000
KATEGORI = ["Kamera", "Lensa", "Drone", "Proyektor", "Tenda", "Alat Camping",
            "Sound System", "Laptop", "Genset", "Alat Musik"]

db = mysql.connector.connect(
    host=os.getenv("DB_HOST", "mysql"), port=3306, user="root",
    password=os.environ["MYSQL_ROOT_PASSWORD"], database=os.environ["MYSQL_DATABASE"])
cur = db.cursor()
t0 = time.time()

def bulk(sql, rows):
    for i in range(0, len(rows), BATCH):
        cur.executemany(sql, rows[i:i+BATCH])
    db.commit()

# kategori & barang
bulk("INSERT INTO kategori(nama) VALUES (%s)", [(k,) for k in KATEGORI])
kat_w = [1 / (i + 1) for i in range(len(KATEGORI))]
barang, harga, stok_total = [], {}, {}
for i in range(1, N_PROD + 1):
    k = random.choices(range(len(KATEGORI)), kat_w)[0]
    h = max(10000, round(random.lognormvariate(11, 0.8) / 5000) * 5000)
    st = random.randint(20, 200)
    harga[i], stok_total[i] = h, st
    barang.append((k + 1, f"BRG{i:05d}", f"{fake.word().capitalize()} {KATEGORI[k]} {fake.bothify('??-###').upper()}", h, st, st))
bulk("INSERT INTO barang(id_kategori,kode,nama,harga_per_hari,stok_total,stok_tersedia) VALUES (%s,%s,%s,%s,%s,%s)", barang)

# pelanggan (no HP terenkripsi AES, kunci dari environment variable)
cur.execute("SET @k = UNHEX(SHA2(%s,256))", (os.environ["PHONE_KEY"],))
kota = ["Surabaya", "Jakarta", "Bandung", "Malang", "Semarang", "Medan", "Makassar", "Denpasar"]
kota_w = [30, 25, 12, 10, 8, 6, 5, 4]
for i in range(N_PEL):
    cur.execute("INSERT INTO pelanggan(nama,email,no_hp_enc,kota,created_at) VALUES (%s,%s,AES_ENCRYPT(%s,@k),%s,%s)",
                (fake.name(), f"user{i+1}@{fake.free_email_domain()}", fake.phone_number(),
                 random.choices(kota, kota_w)[0], fake.date_time_between("-3y", "-2y")))
db.commit()

# pengguna aplikasi
def h_(p): return bcrypt.hashpw(p.encode(), bcrypt.gensalt(rounds=10)).decode()
cur.execute("INSERT INTO pengguna(username,password_hash,role) VALUES ('admin',%s,'admin'),('operator',%s,'operator')",
            (h_("admin123"), h_("operator123")))
pw = h_("pelanggan123")
bulk("INSERT INTO pengguna(username,password_hash,role,id_pelanggan) VALUES (%s,%s,'pelanggan',%s)",
     [(f"pelanggan{i}", pw, i) for i in range(1, 1001)])  # 1000 akun uji untuk JMeter

# penyewaan + pembayaran
brg_cum = list(itertools.accumulate(1 / (r ** 0.8) for r in range(1, N_PROD + 1)))
pel_cum = list(itertools.accumulate(1 / (r ** 0.6) for r in range(1, N_PEL + 1)))
now = datetime.now()
start, end = now - timedelta(days=730), now - timedelta(days=30)
span = (end - start).total_seconds()
berjalan = {}

S_SQL = ("INSERT INTO penyewaan(id_penyewaan,id_pelanggan,id_barang,tgl_sewa,durasi_hari,"
         "tgl_kembali_rencana,tgl_kembali_aktual,status,total_biaya,denda) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)")
B_SQL = "INSERT INTO pembayaran(id_penyewaan,tgl_bayar,metode,jumlah) VALUES (%s,%s,%s,%s)"
sewa, bayar = [], []
for oid in range(1, N_SEWA + 1):
    pel = random.choices(range(1, N_PEL + 1), cum_weights=pel_cum)[0]
    brg = random.choices(range(1, N_PROD + 1), cum_weights=brg_cum)[0]
    dur = random.choices([1, 2, 3, 5, 7, 14], [30, 25, 20, 12, 10, 3])[0]
    status = random.choices(["berjalan", "selesai", "batal"], [1, 94, 5])[0]
    if status == "berjalan" and berjalan.get(brg, 0) >= stok_total[brg] - 1:
        status = "selesai"
    if status == "berjalan":
        berjalan[brg] = berjalan.get(brg, 0) + 1
        tgl = now - timedelta(days=random.random() * dur)
    else:
        tgl = start + timedelta(seconds=span * random.betavariate(2, 1))
    rencana = tgl + timedelta(days=dur)
    biaya, denda, aktual = harga[brg] * dur, 0, None
    if status == "selesai":
        telat = random.choices([0, 1, 2, 3, 5], [80, 10, 5, 3, 2])[0]
        aktual = rencana + timedelta(days=telat)
        denda = int(harga[brg] * 0.5 * telat)
    elif status == "batal":
        biaya = 0
    sewa.append((oid, pel, brg, tgl, dur, rencana, aktual, status, biaya, denda))
    if status != "batal":
        bayar.append((oid, tgl, random.choices(["tunai", "transfer", "qris"], [20, 45, 35])[0], biaya + denda))
    if len(sewa) == BATCH:
        bulk(S_SQL, sewa); bulk(B_SQL, bayar); sewa, bayar = [], []
        print(f"penyewaan {oid}/{N_SEWA}", flush=True)
if sewa:
    bulk(S_SQL, sewa); bulk(B_SQL, bayar)

# sinkronkan stok dengan sewa yang masih berjalan
for brg, n in berjalan.items():
    cur.execute("UPDATE barang SET stok_tersedia = stok_total - %s WHERE id_barang=%s", (n, brg))
db.commit()
print(f"Selesai dalam {time.time()-t0:.1f} detik")