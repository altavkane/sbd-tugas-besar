from decimal import Decimal, InvalidOperation
from flask import (Blueprint, render_template, request, redirect,
                   url_for, flash, abort)
import mysql.connector
from auth import login_required
from db import query, execute

bp = Blueprint("barang", __name__, url_prefix="/barang")
PER_PAGE = 20
STAFF = ("admin", "operator")


def baca_form():
    f = request.form
    try:
        data = {
            "id_kategori": int(f["id_kategori"]),
            "kode": f["kode"].strip(),
            "nama": f["nama"].strip(),
            "harga": Decimal(f["harga_per_hari"]),
            "stok_total": int(f["stok_total"]),
        }
    except (KeyError, ValueError, InvalidOperation):
        return None, "Isian tidak valid"
    if not data["kode"] or not data["nama"]:
        return None, "Kode dan nama wajib diisi"
    if data["harga"] <= 0 or data["stok_total"] < 0:
        return None, "Harga harus lebih dari 0 dan stok tidak boleh negatif"
    return data, None


@bp.route("/")
@login_required(STAFF)
def daftar():
    q = request.args.get("q", "").strip()
    page = max(request.args.get("page", 1, type=int), 1)
    where, params = "", []
    if q:
        where = "WHERE b.nama LIKE %s OR b.kode LIKE %s"
        params = [f"%{q}%", f"%{q}%"]
    total = query(f"SELECT COUNT(*) AS n FROM barang b {where}", params)[0]["n"]
    rows = query(
        "SELECT b.id_barang, b.kode, b.nama, k.nama AS kategori, "
        "b.harga_per_hari, b.stok_total, b.stok_tersedia "
        "FROM barang b JOIN kategori k ON k.id_kategori = b.id_kategori "
        f"{where} ORDER BY b.id_barang LIMIT %s OFFSET %s",
        params + [PER_PAGE, (page - 1) * PER_PAGE])
    pages = max((total + PER_PAGE - 1) // PER_PAGE, 1)
    return render_template("barang_list.html", rows=rows, q=q,
                           page=page, pages=pages, total=total)


@bp.route("/tambah", methods=["GET", "POST"])
@login_required(STAFF)
def tambah():
    kategori = query("SELECT id_kategori, nama FROM kategori ORDER BY nama")
    if request.method == "POST":
        data, err = baca_form()
        if err:
            flash(err)
        else:
            try:
                execute(
                    "INSERT INTO barang (id_kategori, kode, nama, harga_per_hari, "
                    "stok_total, stok_tersedia) VALUES (%s,%s,%s,%s,%s,%s)",
                    (data["id_kategori"], data["kode"], data["nama"],
                     data["harga"], data["stok_total"], data["stok_total"]))
                flash("Barang ditambahkan")
                return redirect(url_for("barang.daftar"))
            except mysql.connector.errors.IntegrityError:
                flash("Kode barang sudah dipakai atau kategori tidak valid")
        return render_template("barang_form.html", kategori=kategori,
                               b=request.form, judul="Tambah barang")
    return render_template("barang_form.html", kategori=kategori,
                           b={}, judul="Tambah barang")


@bp.route("/<int:id_barang>/ubah", methods=["GET", "POST"])
@login_required(STAFF)
def ubah(id_barang):
    rows = query("SELECT * FROM barang WHERE id_barang = %s", (id_barang,))
    if not rows:
        abort(404)
    lama = rows[0]
    kategori = query("SELECT id_kategori, nama FROM kategori ORDER BY nama")
    if request.method == "POST":
        data, err = baca_form()
        if not err:
            tersedia = lama["stok_tersedia"] + data["stok_total"] - lama["stok_total"]
            if tersedia < 0:
                err = "Stok total lebih kecil dari jumlah yang sedang disewa"
        if err:
            flash(err)
        else:
            try:
                execute(
                    "UPDATE barang SET id_kategori=%s, kode=%s, nama=%s, "
                    "harga_per_hari=%s, stok_total=%s, stok_tersedia=%s "
                    "WHERE id_barang=%s",
                    (data["id_kategori"], data["kode"], data["nama"],
                     data["harga"], data["stok_total"], tersedia, id_barang))
                flash("Barang diperbarui")
                return redirect(url_for("barang.daftar"))
            except mysql.connector.errors.IntegrityError:
                flash("Kode barang sudah dipakai atau kategori tidak valid")
        return render_template("barang_form.html", kategori=kategori,
                               b=request.form, judul="Ubah barang")
    return render_template("barang_form.html", kategori=kategori,
                           b=lama, judul="Ubah barang")


@bp.route("/<int:id_barang>/hapus", methods=["POST"])
@login_required(("admin",))
def hapus(id_barang):
    try:
        execute("DELETE FROM barang WHERE id_barang = %s", (id_barang,))
        flash("Barang dihapus")
    except mysql.connector.errors.IntegrityError:
        flash("Barang tidak bisa dihapus karena sudah punya riwayat penyewaan")
    return redirect(url_for("barang.daftar"))
