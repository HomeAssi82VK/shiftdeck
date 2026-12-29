# Native Home-Assistant-Entitäten

Die Integration erzeugt Entitäten im Hintergrund, unabhängig davon, ob ein Dashboard geöffnet ist. In Version 1.4.2 beziehen sich alle nativen Entitäten auf das Profil `default`.

Die tatsächlichen `entity_id`-Werte können durch frühere Installationen, Umbenennungen oder die Entity Registry abweichen. Unter **Einstellungen → Geräte & Dienste → Entitäten** nach „ShiftDeck“ suchen. Anzeigename und interne Kennung sind in der folgenden Tabelle stabil beschrieben; ein geratener Entity-Name sollte nicht ungeprüft in Automationen übernommen werden.

## Sensoren

| Anzeigename | Wert |
| --- | --- |
| ShiftDeck Schicht heute | Heutige erkannte/geplante Schicht |
| ShiftDeck Schicht morgen | Schicht am Folgetag |
| ShiftDeck Aktuelle Schicht | Momentan laufende zeitgebundene Schicht |
| ShiftDeck Nächste Schicht | Nächste zeitgebundene Schicht im Suchfenster |
| ShiftDeck Tageskategorie | Arbeit/Freizeit; bei fehlender Planung unbestimmt |
| ShiftDeck Nächster freier Tag | Nächster bekannter zeitloser Tag |
| ShiftDeck Nächster Schichtbeginn | Zeitstempel |
| ShiftDeck Nächstes Schichtende | Zeitstempel |
| ShiftDeck Aktuelles Schichtende | Zeitstempel |
| ShiftDeck Bezahlte Mehrarbeit | Stunden der berechneten bezahlten Mehrarbeit |
| ShiftDeck Zeitkonto Jahresende (Prognose) | Jahresendprognose des ersten normalen Stundenkontos |
| ShiftDeck + eigener Kontoname | Dynamisch erzeugter Sensor für jedes Konto |

Kontosensoren enthalten zusätzliche Attribute, etwa Übertrag, Obergrenze, bezahlte Mehrarbeit, Jahresanspruch oder Jahresendprognose. Die Prognosesensoren nennen außerdem, ob der Jahreskalender vollständig abgefragt wurde.

## Binärsensoren

| Anzeigename | Bedeutung |
| --- | --- |
| ShiftDeck Im Dienst | Eine zeitgebundene Schicht läuft gerade |
| ShiftDeck Heute arbeitsfrei | Heute ist ausdrücklich als zeitloser Tag geplant |
| ShiftDeck Morgen arbeitsfrei | Morgen ist ausdrücklich als zeitloser Tag geplant |

Ein nicht geplanter Tag gilt nicht automatisch als arbeitsfrei. Für eine Nachtschicht kann „Im Dienst“ noch durch den Dienst des Vortags gesetzt sein.

## Kalender

**ShiftDeck Dienstplan** stellt den aufgelösten Plan als HA-Kalender bereit. Zeitgebundene Schichten erhalten Beginn und Ende; freie zeitlose Schichten werden als Ganztagstermine dargestellt. Dieser Kalender ist schreibgeschützt. Bearbeitet wird im ShiftDeck-Cockpit.

Eine Kalenderabfrage wird auf maximal etwa 400 Tage begrenzt. Die operativen Statussensoren suchen ungefähr 62 Tage nach vorn; die Jahresprognose berechnet dagegen bis zum Jahresende.

## Aktualisierung

- Hintergrundberechnung ungefähr alle zwei Minuten.
- Profiländerungen lösen eine zeitnahe Neuberechnung aus.
- Externer operativer Kalender wird ungefähr alle zehn Minuten erneut geladen; die Jahresprognose hat einen separaten, ungefähr stündlichen Abrufhorizont.
- Fehler und laufende Nachladevorgänge können die sichtbare Aktualisierung verzögern.
