# Seccheto · Studio fotografico D ed E

## Prova in Preview

D ed E continuano sui percorsi della visita e raggiungono la ripresa della costa. La facciata E e il soggiorno D includono brevi sequenze Cycles governate dallo stesso scroll. Il comando «Resa Blender» consente il confronto alla quota corrente. La pagina `/studio-seccheto` mostra tre confronti a posa fissa. I formati da telefono e desktop usano render distinti. Ai rapporti fuori dal campo dei render la visita prosegue in WebGL.

Il sorgente è la copia di lavoro del FBX dello studio. Camere, muri, terrazze, scale, coperture e posizioni derivano dal progetto. I tessuti, le finiture oggetto della prova, il vetro trasparente, la vegetazione integrativa e l'artwork del soggiorno sono ipotesi di presentazione. L'ultima ripresa è identificata sul sito come «Ripresa del territorio». Serve una ripresa da ciascun affaccio per presentare il panorama effettivo.

## Riproduzione locale

Imposta `ELBA_STUDIO_PROJECT` sul checkout che contiene `assets/seccheto-review/seccheto-working.blend`, i due JSON in `assets/seccheto-cinema/` e gli arredi GLB. Dalla radice del checkout di Preview esegui i comandi seguenti.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$source = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-review/seccheto-working.blend'
& $blender --background --disable-autoexec $source --python-exit-code 1 --python scripts/masterplan/render_seccheto_study.py -- facciata-e living-d aerea --format desktop --device HIP --scale 80 --samples 14 --save-scene
& $blender --background --disable-autoexec $source --python-exit-code 1 --python scripts/masterplan/render_seccheto_study.py -- facciata-e living-d --motion --device HIP --samples 8
node scripts/masterplan/pack-seccheto-study.mjs (Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-fotografico')
node scripts/masterplan/validate-assets.mjs
```

Il comando di confezionamento legge anche le catture WebGL `aerea-webgl.png`, `facciata-e-webgl.png` e `living-d-webgl.png` nella cartella di output. Cattura il canvas a 1152 × 720 con la scena interattiva a posizione 0, 1 per E e 213/72 per D. Lo script Blender usa il sensore verticale dei JSON e gli stessi parametri di camera in ciascun formato. La sequenza di prova campiona una posa su due rispetto ai 24 fps delle camere.

## Cosa determina il salto alla resa fotografica

1. **Territorio verificato.** Acquisisci un drone del pendio o una superficie georeferenziata da affiancare al modello, con quota, orientamento, aree di macchia e costa. I raggi in corrispondenza delle fasce scure della facciata E incontrano più solai dei terrazzamenti. La prova applica la pietra dell'archivio alle facce con materiale `Texture-3`. Le ombre profonde restano visibili e richiedono un controllo dei contatti fra solai, rocce e terreno.
2. **Luce e materiali.** Chiudi la luce su aerea, soglia e interno con la stessa direzione del sole. Chiedi allo studio foto o campioni di intonaco, pietra, coppi, vetrate e legno. Per gli interni scegli arredi con dettagli e tessuti verificabili da vicino, dando priorità alla camera vista dallo scroll.
3. **Prova in movimento.** Prima di renderizzare le due visite, chiudi un tratto continuo che attraversa la soglia per 2–3 secondi. Controlla riflessi, esposizione, contatto delle ombre, stabilità dei serramenti e resa verticale. Alla qualità finale renderizza tutte le pose. Il vento sulle chiome e i riflessi possono essere legati alla stessa posizione della camera.
4. **Raccordo con la presa reale.** Riprendi da quota e focale coerenti con i due affacci. Collega l'ultimo frame Blender e il video dal vero senza cambiare orientamento od orizzonte. Valida le inversioni e il ritaglio da telefono prima di usare la stessa tecnica su tutte le tappe.
