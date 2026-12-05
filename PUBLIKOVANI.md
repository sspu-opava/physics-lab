# Publikování virtuální fyzikální laboratoře

Web je připravený pro GitHub Pages. Stránky kapitol a přehled lekcí se generují
z názvů hotových lekcí; zdrojové simulace a jejich lokální materiály se při
sestavení zachovají.

## Zapnutí GitHub Pages

1. Nahraj celý projekt do GitHub repozitáře.
2. V repozitáři otevři **Settings → Pages**.
3. V části **Build and deployment** nastav **Source: GitHub Actions**.
4. Pushni změny do výchozí větve. Workflow v adresáři .github/workflows sestaví
   web a publikuje ho. Další push do výchozí větve publikování automaticky zopakuje.

Workflow používá relativní odkazy, takže funguje na adrese projektu ve tvaru
https://<uživatel>.github.io/<repozitář>/ i na vlastní doméně.

## Lokální náhled

V kořenové složce projektu spusť příkazy:

    python scripts/build_site.py --output _site
    python -m http.server 8000 --directory _site

Potom otevři http://localhost:8000. Hotový web je ve složce _site.

Sestavení vynechává interní soubory README.txt a zdrojové soubory TeXu;
výukové HTML, PDF, obrázky, audio a video zůstávají součástí webu. Přehrávače
načítají audio a video až po spuštění.
