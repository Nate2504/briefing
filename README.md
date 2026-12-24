# GRC Briefing, private Version

Tägliche News und Lernen für GRC, SecOps und ServiceNow. Läuft kostenlos auf GitHub, ohne eigenen Server und ohne App Store.

**Öffentlich sichtbar:** Code und Bericht. Sie enthalten nichts Persönliches. Dein Profil und dein Lernstand bleiben auf dem iPhone, Schlüssel liegen in den GitHub-Geheimnissen.

## Einrichten (einmalig, am Mac)
1. Konto auf github.com mit deiner **privaten** E-Mail anlegen. Der Kontoname steht später in der Adresse der App. Unter „Settings“, „Emails“ die Option „Keep my email addresses private“ einschalten.
2. GitHub Desktop von desktop.github.com installieren und anmelden. In den Einstellungen unter „Git“ als E-Mail die Adresse wählen, die auf `users.noreply.github.com` endet. Sonst steht deine E-Mail öffentlich im Projekt.
3. In GitHub Desktop „Add Existing Repository“ wählen, diesen Ordner öffnen und „create a repository“ anklicken. Dann „Publish repository“ und den Haken bei „Keep this code private“ **entfernen**.
4. Auf github.com im Projekt: „Settings“, „Pages“, bei „Source“ **GitHub Actions** wählen.
5. „Settings“, „Secrets and variables“, „Actions“: diese Geheimnisse anlegen.
   - `PUSH_SCHLUESSEL`: Inhalt der Datei `push-schluessel.txt` aus diesem Ordner
   - `KONTAKT`: `mailto:` und deine private E-Mail. Sie geht nur an den Push-Dienst von Apple.
   - `ANTHROPIC_API_KEY`: nur, wenn du KI-Zusammenfassungen willst
6. „Actions“, „Tagesbericht“, „Run workflow“. Danach steht die Adresse der App unter „Settings“, „Pages“. Ein roter erster Lauf ist normal, wenn Schritt 4 noch fehlte.

## Auf dem iPhone (ab iOS 16.4)
1. Adresse in Safari öffnen, „Teilen“, „Zum Home-Bildschirm“.
2. App vom Home-Bildschirm öffnen und die vier Fragen beantworten.
3. „Push einschalten“ antippen, den Push-Code kopieren und auf GitHub als Geheimnis `PUSH_ABO` speichern. Mehrere Geräte: ein Code je Zeile.
4. Test: „Actions“, „Tagesbericht“, „Run workflow“, „Nur Testnachricht senden“.

## Mit oder ohne KI
- **Ohne:** Originalmeldungen, nach Schlagwörtern sortiert, teils auf Englisch. 0 €.
- **Mit:** Zusammenfassungen auf Deutsch mit Tipps je Rolle. Schlüssel von platform.claude.com, abgerechnet nach Verbrauch. Setz dort ein Ausgabenlimit.

## Ändern
- Uhrzeit und Tage: `einstellungen.json`
- Quellen und Suchbegriffe: oben in `bericht.py`
- Feste Termine im Ausblick: `termine.json`

## Gut zu wissen
- GitHub prüft alle 30 Minuten, ob deine Uhrzeit erreicht ist, und kann sich verspäten. Stell sie eine Stunde früher, wenn es pünktlich sein soll.
- Fällt eine Quelle aus, kommt der Bericht ohne sie.
- `push-schluessel.txt` nie weitergeben. `.gitignore` hält die Datei vom Hochladen ab.
- Test ohne Netz: `python test_bericht.py`
