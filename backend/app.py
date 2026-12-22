import os
import bcrypt
from flask import (Flask, render_template, request, redirect,
                   url_for, session, flash)
from auth import login_required
from db import query
from barang import bp as barang_bp
from sewa import bp as sewa_bp
from pelanggan import bp as pelanggan_bp

app = Flask(__name__)
app.secret_key = os.environ["SECRET_KEY"]
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.register_blueprint(barang_bp)
app.register_blueprint(sewa_bp)
app.register_blueprint(pelanggan_bp)


@app.route("/health")
def health():
    n = query("SELECT COUNT(*) AS n FROM barang")[0]["n"]
    return {"status": "ok", "jumlah_barang": n}


@app.route("/")
def index():
    if "id_pengguna" in session:
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        rows = query(
            "SELECT id_pengguna, username, password_hash, role, id_pelanggan "
            "FROM pengguna WHERE username = %s", (username,))
        user = rows[0] if rows else None
        if user and bcrypt.checkpw(password.encode(),
                                   user["password_hash"].encode()):
            session.clear()
            session["id_pengguna"] = user["id_pengguna"]
            session["username"] = user["username"]
            session["role"] = user["role"]
            session["id_pelanggan"] = user["id_pelanggan"]
            return redirect(url_for("dashboard"))
        flash("Username atau password salah")
    return render_template("login.html")


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


_CACHE = {}


def query_cached(sql, ttl=300):
    import time
    now = time.time()
    hit = _CACHE.get(sql)
    if hit and now - hit[0] < ttl:
        return hit[1]
    rows = query(sql)
    _CACHE[sql] = (now, rows)
    return rows


@app.route("/dashboard")
@login_required()
def dashboard():
    jumlah_barang = query("SELECT COUNT(*) AS n FROM barang")[0]["n"]
    per_bulan, terlaris = [], []
    if session.get("role") in ("admin", "operator"):
        per_bulan = query_cached(
            "SELECT CONCAT(YEAR(tgl_sewa), '-', LPAD(MONTH(tgl_sewa), 2, '0')) AS bulan, "
            "COUNT(*) AS jumlah, SUM(total_biaya + denda) AS pendapatan "
            "FROM penyewaan WHERE status IN ('berjalan', 'selesai') "
            "AND tgl_sewa >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) "
            "GROUP BY bulan ORDER BY bulan")
        terlaris = query_cached(
            "SELECT b.kode, b.nama, COUNT(*) AS jumlah "
            "FROM penyewaan s JOIN barang b ON b.id_barang = s.id_barang "
            "WHERE s.status IN ('berjalan', 'selesai') "
            "GROUP BY b.id_barang, b.kode, b.nama ORDER BY jumlah DESC LIMIT 10")
    return render_template("dashboard.html", jumlah_barang=jumlah_barang,
                           per_bulan=per_bulan, terlaris=terlaris)


@app.errorhandler(403)
def forbidden(e):
    return render_template("403.html"), 403