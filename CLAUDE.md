# Kávénapló: tudnivalók a fejlesztéshez

Magyar nyelvű kávénapló, főleg iPhone-ra és iPadre, a kezdőképernyőre kitett webappként. A tulajdonossal magyarul, egyszerű szavakkal kommunikálj, nem fejlesztő.

## Felépítés
- `index.html`: a teljes app egy fájlban (CSS, HTML, sima JavaScript). Nincs build, nincs keretrendszer, nincs külső script.
- `manifest.webmanifest`, `icon-*.png`: kezdőképernyős ikon.
- `teszt/proba.js`: Playwright-teszt utánzott GitHub API-val. Futtatás: `node teszt/proba.js`
- `teszt/hibak.js`: a korábban javított hibák ellenőrzése. Futtatás: `node teszt/hibak.js`

## Két repó
- **Kavenaplo-app** (ez, nyilvános): csak kód. A `main` ágból a GitHub Pages szolgálja ki: https://hamorij.github.io/Kavenaplo-app/
- **Kavenaplo** (privát): az adatok. `kavek.json` a kávék, `logok.json` a gyártói logók. Az app böngészőből, a GitHub Contents API-n át írja, minden mentés egy commit. Van benne egy másolat az `index.html`-ből is, ezt érdemes együtt frissíteni.

Ebbe a nyilvános repóba soha ne kerüljön kávéadat, gyártói logó vagy hozzáférési kulcs.

## Élesítés
Ami a `main` ágra kerül, 1-2 perc múlva él. Külön ágon lévő változás nem látszik az appban, amíg nincs beolvasztva. A telefon kb. 10 percig mutathatja a régit, ezért teljesen be kell zárni az appot. Ha a Pages nem a legutolsó commitot építette fel, egy újabb commit elindítja.

## Adatmodell (`kavek.json`: azonosító -> kávé)
- Alap: `nev, marka, arabica` (0-100), `szint, hely, porkoles, lejarat, kiszereles, g2, g1, orles, koffeinmentes, specialty, jegyzet, egyeb`
- `egyeniSzin`: kézzel választott szín indexe, vagy `null` (automatikus)
- `ertekeles`: 1-5 vagy `null`; `itthon`: logikai; `mod`: utolsó szerkesztés (ms)
- `naplo`: őrlési bejegyzések `{id, d, o, j, gy?}`. `d: null` a korábbi beállítás, `gy` a kártyán tett gyors állítás ideje (10 percen belül összevonja)
- `izek`, `sajatIz`, `gyariIzek`, `izSajat`, `izForras`: ízjegyek (1 érezhető, 2 erős)
- `kostolas`: iránytű-bejegyzések `{d, x, y, o, t}`; `recept`: gyári főzési ajánlás

Meglévő mezőt ne nevezz át és ne dobj el. A szerkesztő űrlap mentésekor a nem űrlapos mezőknek meg kell maradniuk.

## Fontos megoldások
- `Store`: olvasás, mentés, ütközéskor újrapróbálás. Mindig a legfrissebb fájlt módosítja (`change`), nem írja felül az egészet.
- A szerkesztő csak az átírt mezőket menti. `pend`: a kártyán állított, még el nem mentett őrlés (a készüléken is megmarad, `kn_orles`). `quick`/`opt`: házikó és csillag azonnali állítása.
- `goTo`: mentés után a kávéhoz görget.
- A kulcs (fine-grained token) csak az eszköz `localStorage`-ában van.
- Minden adat escape-elve kerül a HTML-be (`esc`). A CSP csak az api.github.com-ot engedi.
- Csak a `#pg` görög, a lenti menüsor rögzített. Nyitott ablaknál a háttér nem mozoghat.
- `lay()`: „Itthon van” elöl, utána nagy kártya, kis kártya, egy sor, a régebbiek gyártónként csoportosítva.
- `hold`: a kártyán közvetlenül állított kávé nem ugrik el az ujj alól.
- Kártya: felül őrlés, adag, csillag, pörkölés és ízjegyek, a többi a „Minden adat” alatt. Az őrlés számára koppintva nyílik a napló.
- Itthon van: minden kártyaméretben ugyanaz a feliratos gomb (`ho`), koppintásra mindig rákérdez (`#hq`), és a képernyő nem ugrik el (`draw(2,id)`).
- Színsémák: CSS-változók `data-sema` szerint (`kn_sema`), világos vagy sötét mód `data-theme` (`kn_mod`), eszközönként. Új szín mindig változóval menjen, hogy minden sémában jó legyen.
- Űrlap: a ritkán kellő mezők a `#tov` részben, a mentés gombjai a lent rögzített `.foot` sávban.
- Az animációk kikapcsolnak, ha a készüléken be van állítva a mozgás csökkentése.

## A tulajdonos kérései
- A karamellszínű, eszpresszógépes kinézet marad az alap (mellette választható négy színséma), a csempék egyforma súlyúak.
- Dátum ne látszódjon a kártyákon és az őrlési előzményekben.
- Színek: koffeinmentes kék, 100% Arabica piros, keverék sárga, specialty zöld, a pörkölés szerint négy árnyalatban.
- A szöveg ne legyen kijelölhető, csak a beviteli mezőkben.
- Stoppert nem kér, a gépében van.
- Nagyobb kinézeti változtatás előtt tervet szeretne látni.
