"""Klangdeck per SFTP auf einen LMS-Server kopieren und LMS neu starten.

Aufruf: python deploy.py <user@host[:port]> <plugin-ordner> <lms-url> [--force]

Anmeldung zuerst per SSH-Schlüssel, sonst mit dem Passwort aus
KLANGDECK_SFTP_PASSWORD oder per Eingabe. Neu gestartet wird über den
JSON-RPC-Befehl "restartserver"; spielt gerade ein Player, nur mit --force.
"""

import argparse
import getpass
import http.client
import json
import os
import posixpath
import re
import stat
import sys
import time
import urllib.request
from pathlib import Path

import paramiko

PLUGIN_SRC = Path(__file__).resolve().parent.parent / "Klangdeck"
RESTART_TIMEOUT_S = 180


def parse_target(target):
    user, _, host = target.rpartition("@")
    if not user:
        sys.exit(f"Ziel '{target}' muss die Form user@host[:port] haben")
    host, _, port = host.partition(":")
    return user, host, int(port or 22)


def connect(user, host, port):
    client = paramiko.SSHClient()
    client.load_system_host_keys()
    client.set_missing_host_key_policy(paramiko.WarningPolicy())
    try:
        client.connect(host, port, user, timeout=15)
    except paramiko.AuthenticationException:
        password = os.environ.get("KLANGDECK_SFTP_PASSWORD") or getpass.getpass(f"Passwort für {user}@{host}: ")
        client.connect(host, port, user, password=password, look_for_keys=False, allow_agent=False, timeout=15)
    return client


def remote_entries(sftp, path):
    """Dateien und Ordner unter path (relativ), oder leer, wenn path fehlt."""
    try:
        attrs = sftp.listdir_attr(path)
    except FileNotFoundError:
        return {}
    entries = {}
    for a in attrs:
        is_dir = stat.S_ISDIR(a.st_mode)
        entries[a.filename] = is_dir
        if is_dir:
            for sub, sub_is_dir in remote_entries(sftp, posixpath.join(path, a.filename)).items():
                entries[posixpath.join(a.filename, sub)] = sub_is_dir
    return entries


def upload(sftp, dest):
    local = {}
    for p in sorted(PLUGIN_SRC.rglob("*")):
        rel = p.relative_to(PLUGIN_SRC)
        if not any(part.startswith(".") for part in rel.parts):
            local[rel.as_posix()] = p.is_dir()

    try:
        sftp.stat(dest)
    except FileNotFoundError:
        sftp.mkdir(dest)
        sftp.chmod(dest, 0o755)
    remote = remote_entries(sftp, dest)

    for rel, is_dir in local.items():
        path = posixpath.join(dest, rel)
        if is_dir:
            if rel not in remote:
                sftp.mkdir(path)
                sftp.chmod(path, 0o755)
        else:
            sftp.put(str(PLUGIN_SRC / rel), path)
            sftp.chmod(path, 0o644)
    print(f"{sum(not d for d in local.values())} Dateien nach {dest} kopiert")

    # Wie rsync --delete: was lokal nicht mehr existiert, kommt weg (tiefste Pfade zuerst)
    for rel in sorted(set(remote) - set(local), key=lambda r: r.count("/"), reverse=True):
        path = posixpath.join(dest, rel)
        (sftp.rmdir if remote[rel] else sftp.remove)(path)
        print(f"entfernt: {path}")


def lms_request(lms, *command):
    body = json.dumps({"id": 1, "method": "slim.request", "params": ["", list(command)]}).encode()
    req = urllib.request.Request(f"{lms}/jsonrpc.js", body, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as res:
        return json.load(res).get("result", {})


def restart(lms, version, force):
    playing = [p["name"] for p in lms_request(lms, "players", 0, 100).get("players_loop", []) if p.get("isplaying")]
    if playing and not force:
        sys.exit(f"LMS nicht neu gestartet, weil gerade {', '.join(playing)} spielt. Mit --force trotzdem neu starten.")

    try:
        lms_request(lms, "restartserver")
    except (http.client.RemoteDisconnected, ConnectionError):
        pass   # LMS beendet sich oft, bevor es antwortet
    print("LMS wird neu gestartet …")
    time.sleep(5)
    deadline = time.monotonic() + RESTART_TIMEOUT_S
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(f"{lms}/klangdeck", timeout=5) as res:
                if f"?v={version}" in res.read().decode():
                    print(f"Klangdeck {version} läuft: {lms}/klangdeck")
                    return
        except OSError:
            pass
        time.sleep(3)
    sys.exit(f"Nach {RESTART_TIMEOUT_S} s liefert {lms}/klangdeck noch nicht Version {version}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("target", help="user@host[:port] für SFTP")
    ap.add_argument("plugindir", help="Plugin-Ordner von LMS, wie ihn SFTP sieht")
    ap.add_argument("lms", help="URL von LMS, z. B. http://nas:9000")
    ap.add_argument("--force", action="store_true", help="auch neu starten, wenn gerade etwas spielt")
    args = ap.parse_args()

    version = re.search(r"<version>([^<]+)</version>", (PLUGIN_SRC / "install.xml").read_text(encoding="utf-8")).group(1)
    dest = posixpath.join(args.plugindir, "Klangdeck")
    client = connect(*parse_target(args.target))
    try:
        upload(client.open_sftp(), dest)
    except PermissionError:
        sys.exit(f"Keine Lese-/Schreibrechte für {dest}")
    finally:
        client.close()
    restart(args.lms.rstrip("/"), version, args.force)


if __name__ == "__main__":
    main()
