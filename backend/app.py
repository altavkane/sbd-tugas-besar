from flask import Flask, jsonify
from db import query

app = Flask(__name__)

@app.route("/")
def home():
    n = query("SELECT COUNT(*) AS n FROM barang")[0]["n"]
    return jsonify(status="ok", jumlah_barang=n)