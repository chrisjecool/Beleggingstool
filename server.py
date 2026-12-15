#!/usr/bin/env python3
"""Lokale dev-server voor de Beleggingsleeromgeving.

Alleen voor lokaal gebruik. Bewust gehardend t.o.v. de stdlib-default:
  - luistert alleen op 127.0.0.1 (niet op het hele netwerk)
  - geen map-listing (voorkomt browsen door het project)
  - blokkeert verborgen bestanden (.git, .vscode, .gitleaks.toml, ...) en
    gevoelige mappen/bestanden (node_modules, tools, tests, Platformen, back-ups)
  - threaded, zodat parallelle requests niet op elkaar wachten

Voor productie is er geen server nodig: de app is statisch (één HTML-bestand).

Start:  python server.py      (Ctrl+C stopt)
Let op: op deze machine is python niet standaard geïnstalleerd; het bestand is
daarom niet uitgevoerd. Controleer lokaal met:  python -m py_compile server.py
"""

import http.server
import socketserver
import webbrowser
import os

HOST = "127.0.0.1"
PORT = 8000
DIRECTORY = "."

# Mappen die de dev-server nooit hoeft te serveren (privacy + hygiëne).
DENY_DIRS = {"node_modules", "_backups", "tools", "tests", ".git", ".vscode",
             "Platformen", ".well-known"}
# Bestanden die niet publiek geserveerd hoeven te worden.
DENY_FILES = {"package.json", "package-lock.json", "server.py", ".gitignore",
              ".gitattributes", ".gitleaks.toml", "_headers", "robots.txt"}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def _forbidden(self, path):
        parts = os.path.normpath(path).split(os.sep)
        if any(p.startswith(".") for p in parts if p not in (".", "..")):
            return True
        if any(p in DENY_DIRS for p in parts):
            return True
        name = os.path.basename(path)
        if name in DENY_FILES:
            return True
        # Persoonlijke back-ups (logboek-*.json) niet serveren.
        if name.startswith("logboek-") and name.endswith(".json"):
            return True
        return False

    def list_directory(self, path):
        # Geen directory-index; anders is de hele projectinhoud te browsen.
        self.send_error(403, "Directory listing is disabled")
        return None

    def send_head(self):
        if self._forbidden(self.translate_path(self.path)):
            self.send_error(404, "Not found")
            return None
        return super().send_head()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def run_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))

    with Server((HOST, PORT), Handler) as httpd:
        print(f"Server draait op http://{HOST}:{PORT} (alleen lokaal bereikbaar)")
        print(f"Map: {os.getcwd()}")
        print("Stop met Ctrl+C")
        print()
        webbrowser.open(f"http://{HOST}:{PORT}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer gestopt")


if __name__ == "__main__":
    run_server()
