import os
import bcrypt
import mysql.connector

akun = [
    ("admin", "Admin123!", "admin"),
    ("operator", "Operator123!", "operator"),
]

conn = mysql.connector.connect(
    host=os.getenv("DB_HOST", "mysql"), user="root",
    password=os.environ["MYSQL_ROOT_PASSWORD"],
    database=os.environ["MYSQL_DATABASE"])
cur = conn.cursor()
for username, password, role in akun:
    h = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    cur.execute(
        "INSERT INTO pengguna (username, password_hash, role) VALUES (%s,%s,%s) "
        "ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), role=VALUES(role)",
        (username, h, role))
conn.commit()
conn.close()
print("Akun dibuat:", [a[0] for a in akun])