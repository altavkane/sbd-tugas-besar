from functools import wraps
from flask import session, redirect, url_for, abort


def login_required(roles=None):
    def deco(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if "id_pengguna" not in session:
                return redirect(url_for("login"))
            if roles and session["role"] not in roles:
                abort(403)
            return f(*args, **kwargs)
        return wrapper
    return deco