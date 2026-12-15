import os
import bcrypt
from flask import (Flask, render_template, request, redirect,
                   url_for, session, flash)
from auth import login_required
from db import query
from barang import bp as barang_bp
from sewa import bp as sewa_bp

app = Flask(__name__)
app.secret_key = os.environ["SECRET_KEY"]
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.register_blueprint(barang_bp)
app.register_blueprint(sewa_bp)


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


@app.route("/dashboard")
@login_required()
def dashboard():
    jumlah_barang = query("SELECT COUNT(*) AS n FROM barang")[0]["n"]
    return render_template("dashboard.html", jumlah_barang=jumlah_barang)


@app.errorhandler(403)
def forbidden(e):
    return render_template("403.html"), 403