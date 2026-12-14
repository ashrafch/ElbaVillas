# Seccheto · Studio fotografico D ed E

## Prova in Preview

D ed E continuano sui percorsi della visita e raggiungono la ripresa della costa. Per D le pose Cycles 147–231 coprono l’avvicinamento dal terrazzo, il passaggio della soglia e la rotazione in soggiorno. La facciata E conserva il tratto breve. Lo scroll governa entrambi i percorsi. Il comando «Resa Blender» consente il confronto alla quota corrente. La pagina `/studio-seccheto#soglia-d` mostra il filmato di 85 pose a 24 fps e sei confronti a posa fissa. I formati da telefono e desktop usano render distinti. Ai rapporti fuori dal campo dei render la visita prosegue in WebGL.

Il sorgente è la copia di lavoro del FBX dello studio. Camere, muri, terrazze, scale, coperture e posizioni derivano dal progetto. I tessuti, le finiture oggetto della prova, il vetro trasparente, la vegetazione integrativa e l'artwork del soggiorno sono ipotesi di presentazione. L'ultima ripresa è identificata sul sito come «Ripresa del territorio». Serve una ripresa da ciascun affaccio per presentare il panorama effettivo.

## Luce lungo i percorsi D ed E · 14 dicembre 2026

Il browser interpola tre volumi di visibilità del cielo, prossimità delle superfici e apertura degli ambienti. Blender calcola 64 × 48 × 80 campioni per volume e 20 raggi per punto. Il passo è 20 cm per gli interni e 1,25 m per il sito. Quattro mappe locali aggiungono le ombre di contatto sui pavimenti. Le ante si muovono e aggiornano le ombre del sole. Il contributo diffuso precalcolato resta quello della posa 215.

La visita resta ibrida. La luce precalcolata accompagna il modello 3D lungo le due traiettorie. Le uniche sequenze Cycles nello scroll rimangono il passaggio D e la facciata E. I nuovi render di soggiorno E, scala E e camera D sono confronti a posa fissa in `/studio-seccheto#living-e`. I fotogrammi Cycles della fase precedente conservano la loro ambientazione. La ripresa finale mostra il territorio e proviene da un altro punto di vista.

Le 43 posizioni nel lotto mantengono le coordinate del progetto. Le chiome vicine usano quattro prototipi modellati in Blender e l'atlante dello studio, con una sagoma più stretta lungo gli accessi. La macchia in lontananza usa piani orientati dalla GPU. La superficie di raccordo sotto il lotto e le piante esterne sono illustrative. Il GLB dello studio e i dati di percorso restano invariati. Tessuti, consolle, lampade e stampe sono proposte di presentazione.

### Materiali

Le fotografie di superficie sono [asset CC0 di Poly Haven](https://polyhaven.com/license). Conservare le mappe diffuse JPG 1K in `assets/seccheto-integrale/<id>.jpg`. In Blender e nel browser la scala è espressa in metri. Per la roccia e il terreno la dimensione è adattata alla scena.

| Materiale | Autori |
|---|---|
| [rough_linen](https://polyhaven.com/a/rough_linen) | colormass e Rico Cilliers |
| [white_plaster_02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel |
| [oak_veneer_01](https://polyhaven.com/a/oak_veneer_01) | Jenelle van Heerden |
| [rocky_terrain_02](https://polyhaven.com/a/rocky_terrain_02) | Amal Kumar |
| [coast_land_rocks_01](https://polyhaven.com/a/coast_land_rocks_01) | Rob Tuytel e Rico Cilliers |
| [marble_rock_01](https://polyhaven.com/a/marble_rock_01) | Amal Kumar |

### Rigenerare gli arredi, la luce e i confronti

Usare la copia `Seccheto-soglia-D.blend` ottenuta con la procedura successiva. Eseguire i comandi dal worktree web, con `ELBA_STUDIO_PROJECT` impostato sulla radice che contiene i sorgenti. I GLB delle piante e degli arredi sono derivati separati. La scena Cycles conserva la vegetazione della scena sorgente.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$base = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-soglia-d/Seccheto-soglia-D.blend'
$scene = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-integrale/Seccheto-atelier.blend'
& $blender -b --disable-autoexec $base --python-exit-code 1 -P scripts/masterplan/atelier_seccheto.py
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/bake_seccheto_light.py
& $blender -b --disable-autoexec $base --python-exit-code 1 -P scripts/masterplan/bake_seccheto_light.py -- --site
node scripts/masterplan/pack-seccheto-light.mjs
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/photograph_seccheto.py -- --route E --frames 217 309 --save
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/photograph_seccheto.py -- --route D --frames 433 289
# Con il server in ascolto su 127.0.0.1:3246 oppure con ELBA_VISIT_URL
node scripts/masterplan/capture-seccheto-atelier.mjs --install
node scripts/masterplan/validate-assets.mjs
```

Omettendo `--frames` si calcolano tutte le pose della traiettoria scelta, con sensore verticale da 31 mm e ritaglio centrale desktop. I PNG già completi vengono riutilizzati. Se cambiano scena o luci, archiviare prima la cartella di uscita per evitare di mescolare revisioni. L'installazione aggiorna i confronti, la scheda HTML della hero e i poster del soggiorno E. La generazione di una sequenza completa non la pubblica automaticamente.

## Riproduzione locale

Imposta `ELBA_STUDIO_PROJECT` sul checkout che contiene `assets/seccheto-review/seccheto-working.blend`, i due JSON in `assets/seccheto-cinema/` e gli arredi GLB. Dalla radice del checkout di Preview esegui i comandi seguenti.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$source = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-review/seccheto-working.blend'
& $blender --background --disable-autoexec $source --python-exit-code 1 --python scripts/masterplan/render_seccheto_study.py -- facciata-e living-d aerea --format desktop --device HIP --scale 80 --samples 14 --save-scene
& $blender --background --disable-autoexec $source --python-exit-code 1 --python scripts/masterplan/render_seccheto_study.py -- facciata-e --motion --device HIP --samples 8
$study = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-fotografico/Seccheto-studio-luce.blend'
$passage = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-soglia-d'
& $blender --background --disable-autoexec $study --python-exit-code 1 --python scripts/masterplan/render_d_passage.py -- --save
& $blender --background --disable-autoexec (Join-Path $passage 'Seccheto-soglia-D.blend') --python-exit-code 1 --python scripts/masterplan/render_d_passage.py -- --export-web
Copy-Item -LiteralPath (Join-Path $passage 'arredo-living-d.glb') -Destination public/seccheto/arredo-living-d.glb
node scripts/masterplan/pack-seccheto-study.mjs (Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-fotografico')
node scripts/masterplan/validate-assets.mjs
```

Il comando di confezionamento legge anche le catture WebGL `aerea-webgl.png`, `facciata-e-webgl.png` nella cartella di studio e `living-d-webgl.png` in `assets/seccheto-soglia-d`. Cattura il canvas a 1152 × 720 con la scena interattiva a posizione 0, 1 per E e 213/72 per D. Lo script Blender usa il sensore verticale dei JSON e gli stessi parametri di camera in ciascun formato. Per E si campiona una posa su due. Per D si usano tutte le pose, a 840 × 450 e 512 × 690, con ritaglio centrale vincolato al sensore. Il filmato verticale di confronto usa un ritaglio 320 × 690.

Per riprendere un render D interrotto, passa la scena salvata `Seccheto-soglia-D.blend` allo stesso script con `--` e senza opzioni. Lo script salta i PNG completi. Per modificare la scena, conserva la versione precedente in una cartella separata e riparti dallo studio. Il confezionamento richiede FFmpeg sul PATH. Le immagini dello scroll sono divise in fogli di 16 pose. La visita carica il foglio in uso e quelli adiacenti. La scena interattiva viene ridisegnata durante i raccordi, quando manca un foglio e quando si disattiva «Resa Blender».

Il mare 3D usa le normali animate in Cycles e un campo di increspature legato alla posizione in WebGL. Le dimensioni del mare e la luce sono scenografiche. Il passaggio alla ripresa reale resta un cambio di punto di vista.

## Cosa determina il salto alla resa fotografica

1. **Territorio verificato.** Acquisisci un drone del pendio o una superficie georeferenziata da affiancare al modello, con quota, orientamento, aree di macchia e costa. I raggi in corrispondenza delle fasce scure della facciata E incontrano più solai dei terrazzamenti. La prova applica la pietra dell'archivio alle facce con materiale `Texture-3`. Le ombre profonde restano visibili e richiedono un controllo dei contatti fra solai, rocce e terreno.
2. **Luce e materiali.** Chiudi la luce su aerea, soglia e interno con la stessa direzione del sole. Chiedi allo studio foto o campioni di intonaco, pietra, coppi, vetrate e legno. Per gli interni scegli arredi con dettagli e tessuti verificabili da vicino, dando priorità alla camera vista dallo scroll.
3. **Prova in movimento.** Usa il passaggio della soglia D come campione per le altre tratte. Controlla riflessi, esposizione, contatto delle ombre, stabilità dei serramenti e resa verticale. Alla qualità finale renderizza tutte le pose. Il vento sulle chiome e i riflessi possono essere legati alla stessa posizione della camera.
4. **Raccordo con la presa reale.** Riprendi da quota e focale coerenti con i due affacci. Collega l'ultimo frame Blender e il video dal vero senza cambiare orientamento od orizzonte. Valida le inversioni e il ritaglio da telefono prima di usare la stessa tecnica su tutte le tappe.
