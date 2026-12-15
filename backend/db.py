import os
import mysql.connector.pooling

pool = mysql.connector.pooling.MySQLConnectionPool(
    pool_name="app", pool_size=10,
    host=os.getenv("DB_HOST", "mysql"), port=3306,
    user="app_user", password=os.environ["APP_DB_PASSWORD"],
    database=os.environ["MYSQL_DATABASE"])


def query(sql, params=()):
    conn = pool.get_connection()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute(sql, params)
        return cur.fetchall()
    finally:
        conn.close()


def execute(sql, params=()):
    conn = pool.get_connection()
    try:
        cur = conn.cursor()
        cur.execute(sql, params)
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()
