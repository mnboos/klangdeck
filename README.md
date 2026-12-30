# Klangdeck

Moderne Web-Oberfläche für Deezer in Lyrion/LMS – fürs Handy gebaut, funktioniert auch am PC.
Läuft als LMS-Plugin unter `http://<lms>:9000/klangdeck` und nutzt die Anmeldung des bestehenden
[Deezer-Plugins](https://github.com/philippe44/lms-deezer). Gespielt wird direkt über LMS auf die
Squeezelite-Player, in der Qualität, die im Deezer-Plugin eingestellt ist (bis FLAC).

## Funktionen

- **Start:** Flow, Stimmungen, Flow nach Genre, persönliche Mixe von der Deezer-Startseite, Charts,
  Neuerscheinungen, Radios
- **Suche:** Titel, Alben, Künstler, Playlists, mit Verlauf der letzten Suchbegriffe
- **Bibliothek:** Lieblingstitel, Alben, Künstler, Playlists, Hörverlauf – mit Filter
- **Detailseiten:** Album, Künstler (Top-Titel, Alben, Singles, ähnliche Künstler, Radio), Playlist, Mix
- **Wiedergabe:** Mini-Player, Vollbild-Player mit Seek, Lautstärke, Zufall/Wiederholen, Likes,
  Player-Wechsel; Warteschlange mit Springen, Verschieben, Entfernen
- Jeder Titel/jedes Album: *Als Nächstes*, *Zur Warteschlange*, *Zum Album/Künstler*, *Künstler-Radio*

## Installation

Voraussetzung: LMS ≥ 8.3 mit installiertem und angemeldetem Deezer-Plugin.

1. In LMS unter *Einstellungen → Information* den Ordner für **Plugins** nachsehen
   (Debian-Paket meist `/var/lib/squeezeboxserver/Plugins`).
2. Den Ordner `Klangdeck/` dorthin kopieren (oder `Klangdeck.zip` dort nach `Klangdeck/` entpacken).
3. LMS neu starten.

Mit `just deploy` geht beides in einem Schritt (siehe *Entwicklung*).
4. Im Browser `http://<lms>:9000/klangdeck` öffnen. Auf dem Handy: *Zum Startbildschirm hinzufügen*.

Alternativ als Repository: `Klangdeck.zip` als GitHub-Release hochladen und
`https://raw.githubusercontent.com/mnboos/klangdeck/main/repo.xml` in LMS unter *Plugins → Weitere Repositorys* eintragen.

## So funktioniert es

```
Browser ──JSON-RPC──► LMS /jsonrpc.js
                        ├─ klangdeck <befehl> ──► Klangdeck-Plugin ──► interne API des Deezer-Plugins
                        └─ status / playlist / mixer … (Standard-LMS-Befehle)
```

Das Plugin registriert den Befehl `klangdeck` (`status`, `home`, `flows`, `radios`, `chart`,
`releases`, `search`, `album`, `artist`, `playlist`, `mix`, `favorites`, `history`, `like`, `play`, `playing`).
Die eigene Deezer-API für Drittanbieter-Apps ist geschlossen, deshalb läuft alles über die Sitzung
des Deezer-Plugins.

**Hinweis:** Klangdeck ruft interne Funktionen des Deezer-Plugins auf (geprüft gegen Version 3.4.0).
Ändert sich dort etwas Grundlegendes, kann ein Update von Klangdeck nötig werden.

## Entwicklung

```sh
just test         # Perl-Backend gegen Stubs + JS-Syntax
just mock         # Mock-LMS mit Testdaten auf http://127.0.0.1:9123/klangdeck
just test-ui      # Oberfläche mit Playwright durchklicken, Screenshots in test/shots
just package      # Klangdeck.zip bauen, sha1 in repo.xml eintragen
just deploy       # per SFTP auf den LMS-Server kopieren und LMS neu starten
```

`just deploy` liest Ziel und Ordner aus einer `.env` im Projektordner (nicht im Repository):

```sh
KLANGDECK_SFTP=deploy@nas                                             # SFTP-Benutzer und Host
KLANGDECK_PLUGIN_DIR=/docker/lms/config/cache/Plugins                 # Plugin-Ordner, wie SFTP ihn sieht
KLANGDECK_LMS=http://nas:9000                                         # LMS-Weboberfläche
# KLANGDECK_SFTP_PASSWORD=…                                           # sonst SSH-Schlüssel oder Abfrage
```

Das Skript ersetzt `Klangdeck/` im Plugin-Ordner (veraltete Dateien werden gelöscht) und startet LMS über
den Befehl `restartserver` neu. Spielt gerade ein Player, bricht es vorher ab; `just deploy --force` startet
trotzdem neu.

Bei Änderungen an `app.js`/`app.css` die Version in `index.html` (`?v=`) und `install.xml` erhöhen –
LMS lässt Browser statische Dateien eine Woche lang cachen.
