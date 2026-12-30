# Klangdeck – LMS-Plugin mit Deezer-Weboberfläche

set dotenv-load
# Die Rezepte brauchen sh, grep, sed und perl aus Git for Windows. PowerShell findet sie nicht im PATH,
# und "bash" wäre dort die WSL – deshalb der volle Pfad.
set windows-shell := ["C:/Program Files/Git/bin/sh.exe", "-cu"]
# Git Bash würde /docker/… sonst in einen Windows-Pfad umschreiben
export MSYS_NO_PATHCONV := "1"
export PYTHONUTF8 := "1"

version := `grep -oP '(?<=<version>)[^<]+' Klangdeck/install.xml`

default:
    @just --list

# Backend gegen LMS-/Deezer-Stubs testen
test-backend:
    perl test/backend_test.pl

# Mock-LMS mit Testdaten starten (http://127.0.0.1:9123/klangdeck)
mock port="9123":
    python3 test/mock_lms.py {{port}}

# Oberfläche gegen das Mock-LMS durchklicken, Screenshots in test/shots
test-ui:
    #!/usr/bin/env bash
    set -euo pipefail
    python3 test/mock_lms.py 9123 & pid=$!
    trap "kill $pid" EXIT
    sleep 1
    uv run --with playwright python test/ui_test.py http://127.0.0.1:9123

test: test-backend
    node --check Klangdeck/HTML/EN/plugins/Klangdeck/app.js

# Plugin-ZIP für LMS bauen und repo.xml (sha1) aktualisieren
package: test
    rm -f Klangdeck.zip
    cd Klangdeck && zip -qr ../Klangdeck.zip . -x '.*'
    sed -i "s|<sha>.*</sha>|<sha>$(sha1sum Klangdeck.zip | cut -d' ' -f1)</sha>|; s|version=\"[^\"]*\"|version=\"{{version}}\"|; s|download/[^/]*/Klangdeck.zip|download/{{version}}/Klangdeck.zip|" repo.xml
    @echo "Klangdeck.zip ({{version}}) gebaut"

# Ziel, Ordner und URL kommen aus .env (siehe README); --force startet auch während der Wiedergabe neu
# Plugin per SFTP auf den LMS-Server kopieren und LMS neu starten
deploy *flags: test
    uv run --quiet --with paramiko python -I tools/deploy.py "$KLANGDECK_SFTP" "$KLANGDECK_PLUGIN_DIR" "$KLANGDECK_LMS" {{flags}}
