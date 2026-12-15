from datetime import datetime, timedelta
from flask import (Blueprint, render_template, request, redirect,
                   url_for, flash, current_app)
from auth import login_required
from db import pool

bp = Blueprint("sewa", __name__, url_prefix="/sewa")
STAFF = ("admin", "operator")
METODE = ("tunai", "transfer", "qris")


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
        kembali = now + timedelta(days=durasi)

        cur.execute(
            "INSERT INTO penyewaan (id_pelanggan, id_barang, tgl_sewa, "
            "durasi_hari, tgl_kembali_rencana, status, total_biaya, denda) "
            "VALUES (%s,%s,%s,%s,%s,'berjalan',%s,0)",
            (id_pelanggan, b["id_barang"], now, durasi, kembali, total))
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