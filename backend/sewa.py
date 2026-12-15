from datetime import datetime, timedelta
from flask import (Blueprint, render_template, request, redirect,
                   url_for, flash, current_app, session)
from auth import login_required
from db import pool, query

bp = Blueprint("sewa", __name__, url_prefix="/sewa")
STAFF = ("admin", "operator")
METODE = ("tunai", "transfer", "qris")
PER_PAGE = 20
STATUS = ("berjalan", "selesai", "batal")


@bp.route("/", methods=["GET", "POST"])
@login_required(STAFF)
def sewa():
    if request.method == "GET":
        return render_template("sewa_form.html", f={})

    try:
        id_pelanggan = int(request.form["id_pelanggan"])
        kode = request.form["kode"].strip()
        durasi = int(request.form["durasi_hari"])
        metode = request.form["metode"]
    except (KeyError, ValueError):
        flash("Isian tidak valid")
        return render_template("sewa_form.html", f=request.form)

    if not kode or durasi < 1 or durasi > 365 or metode not in METODE:
        flash("Kode wajib diisi, durasi 1-365 hari, metode harus valid")
        return render_template("sewa_form.html", f=request.form)

    conn = pool.get_connection()
    try:
        conn.start_transaction()
        cur = conn.cursor(dictionary=True)

        cur.execute("SELECT id_pelanggan FROM pelanggan "
                    "WHERE id_pelanggan = %s", (id_pelanggan,))
        if not cur.fetchone():
            raise ValueError("Pelanggan tidak ditemukan")

        cur.execute("SELECT id_barang, nama, harga_per_hari, stok_tersedia "
                    "FROM barang WHERE kode = %s FOR UPDATE", (kode,))
        b = cur.fetchone()
        if not b:
            raise ValueError("Kode barang tidak ditemukan")
        if b["stok_tersedia"] < 1:
            raise ValueError("Stok barang habis")

        total = b["harga_per_hari"] * durasi
        now = datetime.now().replace(microsecond=0)
        kembali_rencana = now + timedelta(days=durasi)

        cur.execute(
            "INSERT INTO penyewaan (id_pelanggan, id_barang, tgl_sewa, "
            "durasi_hari, tgl_kembali_rencana, status, total_biaya, denda) "
            "VALUES (%s,%s,%s,%s,%s,'berjalan',%s,0)",
            (id_pelanggan, b["id_barang"], now, durasi, kembali_rencana, total))
        id_sewa = cur.lastrowid

        cur.execute(
            "INSERT INTO pembayaran (id_penyewaan, tgl_bayar, metode, jumlah) "
            "VALUES (%s,%s,%s,%s)", (id_sewa, now, metode, total))

        cur.execute("UPDATE barang SET stok_tersedia = stok_tersedia - 1 "
                    "WHERE id_barang = %s", (b["id_barang"],))
        conn.commit()
    except ValueError as e:
        conn.rollback()
        flash(str(e))
        return render_template("sewa_form.html", f=request.form)
    except Exception:
        conn.rollback()
        current_app.logger.exception("Transaksi sewa gagal")
        flash("Transaksi gagal, tidak ada data yang tersimpan")
        return render_template("sewa_form.html", f=request.form)
    finally:
        conn.close()

    flash(f"Penyewaan #{id_sewa} berhasil: {b['nama']}, {durasi} hari, "
          f"total Rp {total:,.0f}")
    return redirect(url_for("sewa.sewa"))


@bp.route("/riwayat")
@login_required()
def riwayat():
    page = max(request.args.get("page", 1, type=int), 1)
    status = request.args.get("status", "")
    dari = request.args.get("dari", "")
    sampai = request.args.get("sampai", "")
    id_pel = request.args.get("id_pelanggan", type=int)
    if session["role"] == "pelanggan":
        id_pel = session["id_pelanggan"]

    where, params = [], []
    if id_pel:
        where.append("s.id_pelanggan = %s"); params.append(id_pel)
    if status in STATUS:
        where.append("s.status = %s"); params.append(status)
    if dari:
        where.append("s.tgl_sewa >= %s"); params.append(dari)
    if sampai:
        where.append("s.tgl_sewa < DATE_ADD(%s, INTERVAL 1 DAY)"); params.append(sampai)
    clause = ("WHERE " + " AND ".join(where)) if where else ""

    rows = query(
        "SELECT s.id_penyewaan, s.tgl_sewa, p.nama AS pelanggan, b.nama AS barang, "
        "s.durasi_hari, s.status, (s.total_biaya + s.denda) AS total "
        "FROM penyewaan s "
        "JOIN pelanggan p ON p.id_pelanggan = s.id_pelanggan "
        "JOIN barang b ON b.id_barang = s.id_barang "
        f"{clause} ORDER BY s.id_penyewaan DESC LIMIT %s OFFSET %s",
        params + [PER_PAGE + 1, (page - 1) * PER_PAGE])
    has_next = len(rows) > PER_PAGE
    args = {k: v for k, v in (("status", status), ("dari", dari),
                              ("sampai", sampai), ("id_pelanggan", id_pel)) if v}
    return render_template("riwayat.html", rows=rows[:PER_PAGE], page=page,
                           has_next=has_next, args=args, f=request.args)


@bp.route("/kembali", methods=["GET", "POST"])
@login_required(STAFF)
def kembali():
    if request.method == "GET":
        return render_template("kembali_form.html", f={})
    try:
        id_sewa = int(request.form["id_penyewaan"])
        metode = request.form.get("metode", "tunai")
    except (KeyError, ValueError):
        flash("ID penyewaan tidak valid")
        return render_template("kembali_form.html", f=request.form)
    if metode not in METODE:
        flash("Metode bayar tidak valid")
        return render_template("kembali_form.html", f=request.form)

    conn = pool.get_connection()
    try:
        conn.start_transaction()
        cur = conn.cursor(dictionary=True)
        cur.execute(
            "SELECT s.id_barang, s.tgl_kembali_rencana, s.status, b.harga_per_hari "
            "FROM penyewaan s JOIN barang b ON b.id_barang = s.id_barang "
            "WHERE s.id_penyewaan = %s FOR UPDATE OF s", (id_sewa,))
        s = cur.fetchone()
        if not s:
            raise ValueError("Penyewaan tidak ditemukan")
        if s["status"] != "berjalan":
            raise ValueError("Penyewaan ini sudah selesai atau dibatalkan")

        now = datetime.now().replace(microsecond=0)
        telat = max((now - s["tgl_kembali_rencana"]).days, 0)
        denda = int(s["harga_per_hari"] / 2) * telat

        cur.execute("UPDATE penyewaan SET status = 'selesai', "
                    "tgl_kembali_aktual = %s, denda = %s WHERE id_penyewaan = %s",
                    (now, denda, id_sewa))
        cur.execute("UPDATE barang SET stok_tersedia = stok_tersedia + 1 "
                    "WHERE id_barang = %s", (s["id_barang"],))
        if denda > 0:
            cur.execute("INSERT INTO pembayaran (id_penyewaan, tgl_bayar, metode, jumlah) "
                        "VALUES (%s,%s,%s,%s)", (id_sewa, now, metode, denda))
        conn.commit()
    except ValueError as e:
        conn.rollback()
        flash(str(e))
        return render_template("kembali_form.html", f=request.form)
    except Exception:
        conn.rollback()
        current_app.logger.exception("Pengembalian gagal")
        flash("Pengembalian gagal, tidak ada data yang berubah")
        return render_template("kembali_form.html", f=request.form)
    finally:
        conn.close()

    flash(f"Penyewaan #{id_sewa} dikembalikan. Terlambat {telat} hari, denda Rp {denda:,.0f}")
    return redirect(url_for("sewa.kembali"))