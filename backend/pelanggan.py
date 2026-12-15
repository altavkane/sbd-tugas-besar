import os
import mysql.connector
from flask import (Blueprint, render_template, request, redirect,
                   url_for, flash, abort)
from auth import login_required
from db import query, execute

bp = Blueprint("pelanggan", __name__, url_prefix="/pelanggan")
STAFF = ("admin", "operator")
PER_PAGE = 20
KEY = os.environ["PHONE_KEY"]


@bp.route("/")
@login_required(STAFF)
def daftar():
    page = max(request.args.get("page", 1, type=int), 1)
    q = request.args.get("q", "").strip()
    where, params = "", []
    if q:
        where = "WHERE nama LIKE %s OR email LIKE %s"
        params = [f"%{q}%", f"%{q}%"]
    rows = query(
        "SELECT id_pelanggan, nama, email, kota FROM pelanggan "
        f"{where} ORDER BY id_pelanggan DESC LIMIT %s OFFSET %s",
        params + [PER_PAGE + 1, (page - 1) * PER_PAGE])
    return render_template("pelanggan_list.html", rows=rows[:PER_PAGE],
                           page=page, has_next=len(rows) > PER_PAGE, q=q)


def baca_form():
    f = {k: request.form.get(k, "").strip() for k in ("nama", "email", "kota", "no_hp")}
    if not f["nama"] or not f["email"] or not f["kota"]:
        return f, "Nama, email, dan kota wajib diisi"
    return f, None


@bp.route("/baru", methods=["GET", "POST"])
@login_required(STAFF)
def baru():
    if request.method == "GET":
        return render_template("pelanggan_form.html", f={}, judul="Tambah pelanggan")
    f, err = baca_form()
    if not err:
        try:
            execute("INSERT INTO pelanggan (nama, email, no_hp_enc, kota) "
                    "VALUES (%s, %s, AES_ENCRYPT(%s, UNHEX(SHA2(%s, 256))), %s)",
                    (f["nama"], f["email"], f["no_hp"] or None, KEY, f["kota"]))
            flash("Pelanggan ditambahkan")
            return redirect(url_for("pelanggan.daftar"))
        except mysql.connector.IntegrityError:
            err = "Email sudah dipakai pelanggan lain"
    flash(err)
    return render_template("pelanggan_form.html", f=f, judul="Tambah pelanggan")


@bp.route("/<int:pid>/ubah", methods=["GET", "POST"])
@login_required(STAFF)
def ubah(pid):
    rows = query("SELECT id_pelanggan, nama, email, kota FROM pelanggan "
                 "WHERE id_pelanggan = %s", (pid,))
    if not rows:
        abort(404)
    if request.method == "GET":
        return render_template("pelanggan_form.html", f=rows[0],
                               judul="Ubah pelanggan #" + str(pid))
    f, err = baca_form()
    if not err:
        try:
            execute("UPDATE pelanggan SET nama=%s, email=%s, kota=%s "
                    "WHERE id_pelanggan=%s", (f["nama"], f["email"], f["kota"], pid))
            if f["no_hp"]:
                execute("UPDATE pelanggan SET no_hp_enc = AES_ENCRYPT(%s, UNHEX(SHA2(%s, 256))) "
                        "WHERE id_pelanggan=%s", (f["no_hp"], KEY, pid))
            flash("Pelanggan diperbarui")
            return redirect(url_for("pelanggan.daftar"))
        except mysql.connector.IntegrityError:
            err = "Email sudah dipakai pelanggan lain"
    flash(err)
    return render_template("pelanggan_form.html", f=f,
                           judul="Ubah pelanggan #" + str(pid))


@bp.route("/<int:pid>/hapus", methods=["POST"])
@login_required(STAFF)
def hapus(pid):
    try:
        execute("DELETE FROM pelanggan WHERE id_pelanggan=%s", (pid,))
        flash("Pelanggan dihapus")
    except mysql.connector.IntegrityError:
        flash("Tidak bisa dihapus: pelanggan masih punya data sewa atau akun")
    return redirect(url_for("pelanggan.daftar"))