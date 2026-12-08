# VillaForge Werkzeug-Schmiede 1.1

Zentrale, kostenlose Werkzeugbibliothek für Agenten-Villa, OpenHands-Devbox und Agentforge2. Node.js 22 und Git genügen; die neuen Werkzeuge verwenden nur Node-Standardmodule.

```sh
npm run build
npm test
npm run toolsmith -- catalog
npm run toolsmith -- all /pfad/zum/projekt
npm run live
```

Der Katalog enthält Projektinventur (Node, Python, Android/Gradle, Rust, Go), JSON-Validierung und Git-Whitespace-Prüfung. Das ältere Werkzeug projekt-check bleibt kompatibel. Unbekannte Generatornamen werden abgelehnt statt funktionslose Skripte anzulegen.

Die Werkzeuge führen deklarierte Build-Skripte nicht ungefragt aus. Eine erfolgreiche Inventur ist kein erfolgreicher Produkt-Build. Jeder Zielrepo behält seine eigenen Build-, Test- und Release-Gates. Der gemeinsame Integrationsworkflow prüft die zentrale Schmiede vor Verwendung und prüft dann den jeweiligen Checkout; er verwendet keine zusätzlichen Secrets, schreibt nicht in die Zielrepos und erstellt keine Releases. Die Zielworkflows beziehen die zentrale main-Version beim jeweiligen Lauf, inklusive künftiger kompatibler Werkzeugupdates. Änderungen der Werkzeugquelle gehören zuerst in einen getesteten PR.

Die Live-Ansicht zeigt den Katalog und die Paketversion. Sie ist für vertrauenswürdige lokale Netze gedacht; nicht ungeschützt im Internet veröffentlichen.
