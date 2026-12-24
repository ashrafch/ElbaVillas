# Registro dello sviluppo

Ogni voce dice cosa c'era prima, cosa cambia, perché, e dove si trova il lavoro. Le voci più recenti sono in alto. Lo stato tecnico dettagliato della visita resta in [STUDIO_FOTOGRAFICO.md](STUDIO_FOTOGRAFICO.md). Il metodo di resa è in [REALISMO_BLENDER.md](REALISMO_BLENDER.md), il progetto dell'esperienza finale in [HIGGSFIELD_PIANO.md](HIGGSFIELD_PIANO.md).

## 16 dicembre 2026

### La hero si chiude sulle piante: volo di ritorno al tramonto

- **Prima.** La visita finiva sulla ripresa reale verso il mare (tappa «Costa»). Proseguendo con lo scroll la hero si sganciava e la sezione Piante saliva da sotto, con un'altra inquadratura (la facciata al tramonto) e un'altra luce: due blocchi separati.
- **Cambia.**
  - Nuova ultima tappa della visita, «Le piante», per D ed E (`lib/seccheto.ts`).
  - Dopo il mare, la ripresa sfuma di nuovo nella vista della loggia (D) o del vano al primo piano (E), cioè la posa da cui il mare era entrato. Da lì la camera esce in volo sul giardino, vira sul pendio, ritrova la villa e si posa sulla posa della facciata. Intanto il pomeriggio diventa tramonto: il sole si abbassa e scalda, il cielo si arrossa, si accendono le stanze e le finestre.
  - Il volo è una clip di 72 fotogrammi scelta dallo scroll in avanti e all'indietro, come la ripresa del mare (`SecchetoReturn.tsx`). Se la clip non si carica, al suo posto compare in dissolvenza la facciata al tramonto.
  - L'ultimo fotogramma è la stessa facciata al tramonto da cui partono le piante. Con il movimento attivo, la sezione Piante si sovrappone all'ultimo schermo della hero (`-mt-[100svh]`) e resta nascosta finché la hero non è atterrata. Poi compare in dissolvenza sopra un'immagine identica e cambiano solo i controlli (`use-handoff.ts`). Tornando indietro con lo scroll si nasconde e il volo riparte al contrario.
  - Le piante compaiono quando la hero è atterrata. Tornano a nascondersi, e alla facciata, solo se si risale nella hero di oltre mezzo schermo. Una piccola rotellata, o lo scroll che il browser fa per portare in vista un pulsante, le sposta come una normale sezione senza perdere il piano aperto. Senza questo margine, la prima versione perdeva la pianta appena la pagina si spostava di 13 px.
  - La hero passa alle piante il tipo di villa che si stava visitando: le piante cambiano villa (e ripartono dalla facciata) solo se è diversa da quella aperta.
  - Dalla costa, «Entra nelle piante» fa il volo guidato (circa 3 s) invece di saltare alla sezione.
  - Con movimento ridotto la hero resta per immagini (l'ultima è la facciata al tramonto) e le piante seguono sotto, senza sovrapporsi.
- **Perché.** È la richiesta di collegare la hero alle piante in un solo racconto: la visita del pomeriggio finisce sul mare, la sera riporta alla villa, dove si sceglie il piano.
- **Come.** `scripts/masterplan/volo_piante.py`, funzione `ritorno()`:
  - la traiettoria è una Bézier dalla posa finale di `camere-<casa>.json` alla posa della facciata (fotogramma 73);
  - la camera guarda avanti finché è fuori dalla casa, poi vira dalla parte che porta prima la villa in campo;
  - la focale passa da 27 o 23 mm a 39 mm.
  In `piante_seccheto.py`, `twilight()` porta sole, cielo, sfondo, vetri e lampade dal pomeriggio al tramonto di `dusk()`; si lancia con `--volo ritorno`. Il packer codifica `public/seccheto/piante/<casa>-ritorno.mp4` a 1280 × 720 con un fotogramma chiave ogni 4, così la ricerca con lo scroll è rapida in entrambi i sensi. `verify-seccheto-routes.mjs` controlla la nuova tappa: atterraggio sull'ultimo fotogramma, piante visibili solo all'arrivo e di nuovo nascoste tornando al mare.
- **Render.** Prova a 24 fotogrammi al 25 % per la traiettoria: la prima versione restava a guardare il mare per un quarto del volo e poi stava ferma alla fine. Corretta con virata anticipata, arrivo meno frenato e tramonto che cala quando la casa entra in campo. Render definitivo: 72 fotogrammi per casa al 67 % e 16 campioni, 23 min per D e 25 min per E. Clip da 1,8 MB (D) e 1,5 MB (E), caricate solo dalla tappa «Loggia»/«Affaccio» in poi. Gli altri file delle piante sono rimasti identici.
- **Verifiche.** tsc, eslint, `validate-assets` (ora controlla anche la facciata e la clip della nuova tappa), `npm run build`. `verify-seccheto-routes` desktop e verticale, D (14 pose) ed E (12) con costa e ritorno. `assets/qa/plans.mjs` a 1440 e 390 px. `assets/qa/handoff-reduced.mjs`: con movimento ridotto le piante stanno sotto la hero, visibili, e si entra nel piano. Nel browser: dal mare alla facciata in avanti e all'indietro, «Entra nelle piante» fa il volo in circa 3 s, l'ultimo fotogramma coincide con la facciata delle piante su desktop e su telefono.
- **Dove.** Branch `codex/higgsfield-studio`: `lib/seccheto.ts`, `components/masterplan/{SecchetoVisit,SecchetoReturn}.tsx`, `components/plans/{PlanExplorer.tsx,use-handoff.ts,plans.module.css}`, `components/sections/PlansSection.tsx`, `scripts/masterplan/{volo_piante.py,piante_seccheto.py,pack-seccheto-plans.mjs,verify-seccheto-routes.mjs,validate-assets.mjs}`, `public/seccheto/piante/{D,E}-ritorno.mp4`, `ds-previews/section-hero.html`.

### Pubblicazione in produzione

- **Prima.** La produzione (`main`, deployment `dpl_4KUEL4ewukRvQooVBYNfP5hz3rZb`, commit `97e87da`) aveva lo scroll Seccheto in Cycles senza la hero fotografica e senza la sezione piante.
- **Cambia.** Su richiesta, `main` è portato a `043e634` in fast-forward dal branch `codex/higgsfield-studio`, senza commit di merge. Entrano 15 commit: il flusso Higgsfield documentato, il passaggio realistico in Blender delle stanze D ed E, la hero ad alta densità con caricamento progressivo, la sezione piante (arredo, facciata al tramonto, volo di camera, pianta).
- **Perché.** Mostrare l'esperienza completa al cliente su un indirizzo stabile, prima di proseguire lo sviluppo.
- **Dove.** https://elba-villas.vercel.app, deployment `dpl_9aWniUws8qdK6cnvgReoZPk4c8tn`. Verifiche sulla produzione: `assets/qa/plans.mjs` a 1440 e 390 px (D ed E, andata e ritorno, nessun errore) e `verify-seccheto-routes` desktop/verticale D (14 pose) ed E (12). Per tornare indietro: in Vercel, «Instant Rollback» sul deployment `dpl_4KUEL4ewukRvQooVBYNfP5hz3rZb`.

### Un solo piano sequenza: facciata, volo di camera, pianta

- **Prima.** Commit `9ef09e1`: facciata di giorno con schede dei piani separate. Scelto un piano si vedeva uno spaccato a 50° in dissolvenza, poi la pianta si inclinava con un effetto CSS. Erano tre immagini diverse, con inquadrature e luci diverse.
- **Cambia.** Come in `references/floor-plans-reference.mp4`, è un unico piano sequenza nello stesso riquadro 16:9:
  1. **Facciata al tramonto.** Passando con il mouse su un piano della villa, la fascia di quel piano si illumina sulla facciata e in alto a destra compare la scheda con l'anteprima della pianta, gli ambienti e i m². Su touch le fasce restano disegnate leggere. Le stesse scelte sono pulsanti in basso a sinistra, per tastiera e lettori di schermo.
  2. **Volo.** Al clic parte un vero movimento di camera renderizzato in Blender. La camera lascia la posa della facciata, la parte di casa sopra il piano si solleva e scompare, e la camera scende sulla vista dall'alto. Il video dura 2 s; al ritorno lo stesso volo va al contrario.
  3. **Pianta.** L'ultimo fotogramma del volo è la vista dall'alto renderizzata con la stessa camera. Stanze, numeri, anteprime e viste a 360° sono disegnati sul quadrato della pianta, al centro del riquadro. Cursore giorno/tramonto, cambio piano in dissolvenza, «Torna alla facciata» e «← Facciata» nella barra.
- **Come.** `scripts/masterplan/volo_piante.py`, richiamato da `piante_seccheto.py --volo`, usa la stessa sorgente di camera (sensore verticale 22,5 mm) per:
  - la facciata, dalla posa della visita (capitolo 1);
  - la vista dall'alto, a 60 m sopra il piano, con il taglio a 1,25 m e il quadrato della pianta all'80 % dell'altezza;
  - il volo tra le due (Bézier, sollevamento di ciò che sta sopra il piano, taglio dei muri nell'ultimo quarto).
  Luce di tramonto (sole basso e caldo da ovest-sud-ovest, cielo con il sole a 2°), vetri delle aperture resi trasparenti con una luce interna calda, una lampada in ogni stanza oltre ai faretti. Le fasce dei piani sulla facciata sono la proiezione della scatola delle stanze di ciascun piano, scritta in `piante.json`. Il packer produce WebP e i due MP4 per volo (avanti e indietro). Gli spaccati e il codice relativo sono tolti.
- **Render.** Blender Cycles in 2 h 05: 2 facciate a 28 campioni (circa 105 s l'una), 8 viste dall'alto (circa 80 s l'una), 4 voli da 48 fotogrammi al 67 % e 16 campioni (circa 20 min per volo). I voli sono codificati a 1280 × 720 (H.264 vuole lati pari), da 550 a 700 KB l'uno. In tutto `public/seccheto/piante` pesa 5,8 MB; il sito scarica un volo solo quando lo si sceglie, e lo pre-carica al passaggio del mouse.
- **Verifiche.** tsc, eslint, `validate-assets`, `npm run build`. `assets/qa/plans.mjs` a 1440 e 390 px, D ed E: facciata → volo → pianta → facciata, entrambi i piani, punti, viste a 360°, nessun errore, nessuno scorrimento orizzontale. `verify-seccheto-routes` desktop/verticale D (14 pose) ed E (12). Nel browser: la fascia si illumina sul piano giusto, la scheda mostra l'anteprima, il volo atterra esattamente sui contorni delle stanze, il ritorno dura 2 s e si chiude sulla facciata.
- **Dove.** Branch `codex/higgsfield-studio`: `components/plans/`, `lib/seccheto-plans.*`, `scripts/masterplan/{volo_piante.py,piante_seccheto.py,pack-seccheto-plans.mjs}`, `public/seccheto/piante/`, `ds-previews/section-plans.html`. Avanzamento del render: `assets/seccheto-piante/avanzamento-volo.ps1`.

### Piante immersive: dalla facciata alla pianta

- **Prima.** La sezione `#piante` si apriva sul piano terra, dentro una cornice con margini. La facciata era una scheda «Arrivo» alla pari dei piani. Passare da una vista all'altra era una dissolvenza di 0,75 s.
- **Cambia.** La sezione è un percorso a tutto schermo che ricalca la reference `references/floor-plans-reference.mp4`:
  1. **Facciata.** Si parte dalla facciata della casa a tutto schermo, con un lento avvicinamento. Sopra ci sono il titolo «Esplora la casa tipo D», la scelta della villa (D / E, con dissolvenza tra le due facciate), le schede dei due piani con superficie, ambienti e anteprima, e la striscia delle stanze a 360°.
  2. **Spaccato.** Scelto un piano, la camera entra nella facciata e la casa appare tagliata a quel piano, vista dallo stesso lato con un angolo di 50° (1,15 s).
  3. **Pianta.** Lo spaccato si sfuoca sullo sfondo e la pianta scende dall'inclinazione di 46° alla vista dall'alto. Poi compaiono stanze, numeri, lista e cursore della luce. Tra piano terra e primo piano, o tra D ed E, la pianta cambia con una dissolvenza breve. «Facciata» rifà il percorso al contrario: la pianta si rialza nello spaccato e lo spaccato torna facciata (0,7 s).
  Il cursore giorno → sera fonde anche lo spaccato sullo sfondo. Con «riduci movimento» i passaggi sono istantanei. La hero porta alla facciata della casa che si stava guardando.
- **Come.** `piante_seccheto.py --spaccato` (o `--solo-spaccato`) aggiunge una camera prospettica da 30 mm sul lato della facciata, inclinata di 50°, sulla casa tagliata a 1,25 m, con gli stessi arredi e la stessa luce delle piante. `pack-seccheto-plans.mjs` ne produce i WebP a 1680 e 800 px. Componenti: `PlanBackdrop.tsx` (strati a tutto schermo), `PlanFacade.tsx` (prende il posto di `PlanArrival.tsx`), `PlanExplorer.tsx` (scene facciata → spaccato → pianta).
- **Esito.** 8 spaccati da 1680 × 900, 32 campioni, 68–74 s ciascuno; 510 KB nel sito (1680 e 800 px, giorno e sera). Build, tipi, lint, `validate-assets.mjs` e `verify-seccheto-routes.mjs` passano. `assets/qa/plans.mjs` ora parte dalla facciata: scelta della villa, scheda del piano → spaccato → pianta, poi case, piani, 360° e ritorno alla facciata, a 1440 × 900 e 390 × 844, senza errori, in locale e sulla Preview `dpl_Hr2vRsiHUaQvCs2FsbMKedFZJ494`.
- **Dove.** Branch `codex/higgsfield-studio`, commit `9ef09e1`. Spaccati originali in `assets/seccheto-piante/*-spaccato.png`, fuori da Git.

### Arredo proposto nelle stanze vuote delle piante

- **Prima.** Nelle piante erano arredati solo il soggiorno e la camera di D e il soggiorno di E, cioè gli arredi dello studio. Le altre stanze erano pavimento vuoto con un nome dedotto dalla superficie.
- **Cambia.** `scripts/masterplan/arredo_stanze.py` arreda, solo nei render delle piante, le stanze senza arredi e senza scala:
  - cucina al piano terra: piano di lavoro in travertino con lavello e piano cottura, colonna dispensa, tavolo da 6, da 4 o compatto secondo lo spazio;
  - camera al primo piano: letto matrimoniale con testiera, cuscini, plaid, tappeto, comodini con lampade, armadio;
  - bagno sotto i 7 m²: doccia con vetro, WC, lavabo sospeso.
- **Come.** Ogni pezzo poggia su un muro pieno misurato con raggi a 0,5 m e 1 m dal pavimento, mai su una vetrata o un vano porta. Restano liberi 80 cm davanti a ogni porta, lo spazio d'uso di ogni pezzo (60–90 cm) e 50 cm intorno alle pose della visita; dopo ogni pezzo tutte le porte della stanza devono ancora collegarsi. Se un pezzo non entra si prova la misura più piccola o un altro ordine, altrimenti resta fuori e il log lo dice. Armadi e dispensa sono modellati alti 1,2 m, sotto il taglio della pianta: a 2,3 m il taglio li apriva e l'interno buio sembrava un muro.
- **Nel sito.** Gli oggetti si chiamano «Arredo proposto · cucina / bagno / camera»; `piante.json` riporta la destinazione e il sito la mostra come «indicativa». Gli arredi dello studio non vengono toccati.
- **Limiti.** Le viste a 360° e lo scroll della hero non hanno ancora questi arredi: si allineano quando si rifanno con Higgsfield o con un nuovo render. Destinazioni e arredi vanno confermati dallo studio.
- **Esito.** Arredate 9 stanze: cucine D ed E (piano di lavoro 3,2 m, dispensa, tavolo da 4), camere al primo piano di D ed E (letto con comodini, armadio 1,2 m), 5 bagni (nel bagno da 3,6 m² di E entrano doccia e WC, non il lavabo). Le stanze strette ricevono un faretto anche di sera. Peso delle piante nel sito 760 KB. Build, tipi, lint, `validate-assets.mjs`, `verify-seccheto-routes.mjs` e `assets/qa/plans.mjs` passano, in locale e sulla Preview `dpl_BydxZL1mmXHdT3Nyd3ddredxYjaV`.
- **Dove.** Branch `codex/higgsfield-studio`, commit `09570de`. Senza arredo proposto: `piante_seccheto.py -- --senza-arredo`.

### Esplorazione delle piante dopo la hero

- **Prima.** Le piante non esistevano. Dalla hero si arrivava agli spazi solo con il pulsante «Modello 3D ↗», un modello GLB senza interni né stanze, e la visita finiva con «Scopri il progetto» verso il manifesto.
- **Cambia.** Nuova sezione `#piante` subito dopo la hero (`components/sections/PlansSection.tsx`, `components/plans/`), voce «Piante» nel menu. Ricalca la reference `references/floor-plans-reference.mp4`:
  - schede Tipo D / Tipo E e Arrivo / Piano terra / Primo piano / 3D;
  - pianta renderizzata dall'alto con gli arredi, contorni delle stanze, numeri, anteprima al passaggio e lista con le superfici;
  - cursore giorno → sera che fonde due render Cycles; la sera accende faretti caldi nelle stanze;
  - vista a 360° di ogni stanza visitata, con bussola che segue lo sguardo e frecce per passare alla stanza successiva;
  - Arrivo: facciata della casa e striscia delle stanze con vista a 360°.
  La hero ora rimanda alla sezione: «Piante ↓» al posto di «Modello 3D ↗», «Entra nelle piante» all'ultima tappa, con la casa D o E già selezionata. Il modello 3D resta raggiungibile dalla scheda «3D».
- **Come.** `scripts/masterplan/rilievo_piante.py` rileva le stanze dal `.blend` su una griglia di 20 cm allineata ai muri: interno è il solaio `solai_interni` coperto, porte aperte a 1 m, architravi che separano le stanze a 2,35 m. Portico e loggia sono le superfici esterne raggiunte dalle pose della visita. `piante_seccheto.py` rende la pianta con camera ortogonale tagliata a 1,25 m sopra il pavimento, giorno e sera, e scrive `piante.json`. `pack-seccheto-plans.mjs` produce i WebP e `lib/seccheto-plans.json`.
- **Limiti dichiarati nel sito.** Il modello non ha nomi di stanza né sanitari: soggiorno, camera, scala, portico e loggia sono certi (arredo o visita), cucina, bagno e seconda camera sono dedotti dalla superficie e marcati «indicativa». Solo soggiorno e camera di D e soggiorno di E sono arredati. Il terrazzo di E non è rilevato perché la sua superficie non è distinta dal giardino nell'export.
- **Pronto per Higgsfield.** Sorgenti, destinazione e prompt di ciascuna immagine in [HIGGSFIELD_PIANO.md](HIGGSFIELD_PIANO.md#stato-al-16-dicembre-pronto-per-il-ritocco).
- **Esito.** 8 render da 1600 px, 32 campioni, 153–186 s ciascuno. Peso nel sito 740 KB in tutto (WebP 1600 e 1000 px, giorno e sera). Superfici rilevate: D 40,7 m² al piano terra più portico 13,2, 44,8 m² al primo più loggia 9,8; E 59,0 m² al piano terra, 44,8 al primo. Build, tipi, lint, `validate-assets.mjs` e `verify-seccheto-routes.mjs` (ora segue «Entra nelle piante» e apre il 3D dalla sezione) passano. `assets/qa/plans.mjs` percorre case, piani, 360° e Arrivo a 1440 × 900 e 390 × 844 senza errori, in locale e sulla Preview `dpl_CQFNVM7STY4a1YAbgbR4fXsWYB6D`.
- **Dove.** Branch `codex/higgsfield-studio`, commit `984e809`. Render originali in `assets/seccheto-piante/`, fuori da Git; le prove del rilievo con i contorni sovrapposti in `assets/seccheto-piante/prova/rilievo-tutti.jpg`. Avanzamento di un nuovo render: `assets/seccheto-piante/avanzamento-piante.ps1`.

### Hero in alta definizione con la resa realistica

- **Prima.** La hero mostrava i master di produzione: 840 × 620, 6 campioni, luce di riempimento finta, nessun dettaglio nelle stanze. Il browser li ingrandiva a tutto schermo. Il render realistico completo era in corso.
- **Cambia.** Render finito il 16 dicembre alle 12:25: 967 master da 1680 × 1240, tutti completi, controllati a campione. `routeDensity = 2` in `lib/seccheto-study.ts`. I pacchetti sono rigenerati dai master `assets/seccheto-realismo/hd-{D,E}` in WebP q74 (prima q86). I 30 poster della visita sono in JPEG q86 (prima q92), e il poster aereo in `ds-previews/section-hero.html` è aggiornato. Il player decodifica fino a quattro pose avanti nella direzione di marcia (prima due) con quattro decodifiche in parallelo (prima tre). All'apertura scarica tre fogli del percorso corrente e uno dell'altro, invece di tre per ciascuno.
- **Perché.** La nitidezza era il difetto segnalato. Con fotogrammi quattro volte più grandi, senza le modifiche al player lo scroll scendeva a 36–41 pose su 60 con salti di 5, e l'apertura a 20 Mbps saliva a 5,4 s.
- **Esito.** Film desktop 45,1 MB, verticale 34,9 MB, contro 47,1 e 36,1 MB dei pacchetti precedenti misurati sui file del repository. Apertura a 20 Mbps in 3,4 s, a 5 Mbps in 11,2 s. Salto a metà percorso a 5 Mbps in 2,6 s. Scroll 43–45 pose su 60, salto massimo 3. `validate-assets.mjs`, build e `verify-seccheto-routes.mjs` su desktop e verticale per D ed E passano. Confronti e misure in [REALISMO_BLENDER.md](REALISMO_BLENDER.md#pubblicato-nella-hero--quarto-passo).
- **Dove è il prima.** I pacchetti a densità 1 sono nel commit precedente su `codex/higgsfield-studio`; i master di produzione restano in `assets/seccheto-cycles/master-*-6`. Per tornare indietro: `routeDensity = 1` e `node scripts/masterplan/pack-seccheto-routes.mjs --install` senza `ELBA_ROUTE_MASTERS`.
- **Nota.** La voce del 15 dicembre riporta 23,7 MB per il film desktop: era il numero di byte contato dal test di apertura sulla Preview di allora, non il peso dei file nel repository, che era già di 47,1 MB.

## 15 dicembre 2026

### Caricamento progressivo della hero e render completo in alta definizione

- **Prima.** Il browser scaricava tutti gli 82 fogli di un formato, 23,7 MB per il desktop, prima di aprire la visita. Su una linea da 20 Mbps servivano 12,5 s. Con master a densità doppia il peso sarebbe raddoppiato.
- **Cambia.** `seccheto-reel.ts` apre la visita quando sono arrivati i primi tre fogli di ciascun percorso e il foglio sotto la posizione corrente. Gli altri fogli arrivano dopo: prima quelli più vicini alla posizione, con quelli in avanti contati a metà distanza. Se il visitatore salta a una posa non ancora scaricata, il suo foglio passa in testa alla coda e il film tiene l'ultima posa finché non arriva. Il caricamento del formato non usato resta escluso.
- **Esito.** A 20 Mbps la visita si apre in 3,4 s invece di 12,5 s. A 5 Mbps, un salto alla metà del percorso subito dopo l'apertura mostra la posa giusta in 1,8 s. `verify-seccheto-routes.mjs` passa su desktop e verticale per D ed E. Lo scroll resta fluido: 43 pose su 60 con salti di 3. Le misure sono in `assets/qa/opening.mjs` e `assets/qa/jump.mjs`, fuori da Git.
- **Render.** Avviato il 15 dicembre alle 16:10 sul PC di sviluppo, a priorità ridotta: D e poi E, 1680 × 1240, 16 campioni, cinque stanze, esposizione che segue il percorso. È riprendibile: se si interrompe, rilanciare `assets/seccheto-realismo/render-hd.ps1`, che salta le pose già finite. Lo stato è in `render-hd.log`. Un piccolo processo tiene sveglio il PC finché il render è in corso. Non impedisce la sospensione se si chiude il coperchio o si sceglie Sospendi.

### Realismo esteso a tutto il percorso D ed E

- **Prima.** Il passo realistico copriva tre pose del soggiorno D. L'esposizione era fissa a +1,1 e bruciava le pose esterne. I master erano a 840 × 620 e il browser li ingrandiva a tutto schermo.
- **Cambia.** Dettagli in cinque stanze, misurati con raggi dal punto interno di ogni stanza. Battiscopa senza doppioni tra stanze adiacenti. Tende solo dove non intralciano la camera. Esposizione che segue il percorso: −0,48 fuori, +1,1 dentro, raccordata in 0,75 s. Render riprendibile per intervalli di pose (`--frames 1-534`). Opzione `--scale 2` per master a 1680 × 1240.
- **Perché.** Avere la stessa resa su tutta la hero e una nitidezza vera, non un ingrandimento.
- **Esito.** Pose di prova D 1, 145, 181, 289, 400, 534 ed E 217, 400, 433: nessun errore. Esterni invariati, interni più caldi, battiscopa e tende dove servono. A 1680 × 1240 e 16 campioni una posa interna richiede 85–122 s, senza più sfarfallio della produzione. Lo scroll pubblicato non cambia finché non c'è il render completo: circa 20–25 ore di CPU per 967 master.
- **Dove.** `scripts/masterplan/dettagli_interni.py`, `realismo_seccheto.py`, [REALISMO_BLENDER.md](REALISMO_BLENDER.md#tutto-il-percorso-d-ed-e--terzo-passo).

### Scroll più fluido e predisposizione all'alta definizione

- **Prima.** La hero mostrava il fotogramma corrispondente alla posizione esatta della pagina. Una tacca della rotella sposta la pagina di 100 px: sei tacche attraversavano 60 pose mostrandone 7, a salti di 10 pose. I fotogrammi sono larghi 840 px e il browser li allarga a tutto schermo, oltre il doppio su un monitor da 1920 px.
- **Cambia.** `use-seccheto-journey.ts` fa inseguire alla pellicola la posizione della pagina con una costante di 110 ms: la pellicola passa per le pose intermedie. Con il movimento ridotto la posizione resta immediata. `routeDensity` in `lib/seccheto-study.ts` separa il taglio logico (840 × 450 e 456 × 620) dai pixel dei pacchetti. Player, `pack-seccheto-routes.mjs` e `validate-assets.mjs` accettano master a densità doppia. `ELBA_ROUTE_MASTERS` indica al packer una cartella diversa di master. Per ora la densità resta 1, quindi i pacchetti non cambiano.
- **Esito.** Stesse sei tacche: 50 pose mostrate su 60, salto massimo di 2–3 pose. `verify-seccheto-routes.mjs` passa su Chrome desktop e verticale per D ed E.
- **Dove.** Branch `codex/higgsfield-studio`. Misura con `assets/qa/fluidity.mjs` nel worktree, fuori da Git.

### Fascia nera corretta nello scroll

- **Prima.** Nello scroll pubblicato una fascia nera attraversava il soffitto sopra la vetrata del soggiorno, nelle ville D e nelle E. Era presente in 115 pose di D, 125 di E e nei panorami 2, 3 e 4 di entrambe.
- **Cambia.** `seccheto_route_look.separate_slabs` vale ora per ogni render: alza di 3 mm l'intradosso degli otto solai `solai_balconi` che l'export lascia coincidenti con i soffitti interni (8,15 m nelle D, 7,65 m nelle E). Il piano di calpestio dei balconi non si muove. `seccheto_slab_frames.py` trova le pose che inquadrano la zona corretta proiettando punti ogni 10 cm nelle camere e scrive `assets/seccheto-cycles/solai-pose.json`. Solo quelle pose sono state rirenderizzate, con le impostazioni di produzione invariate.
- **Pose rirenderizzate.** D 93–154 e 198–250; E 108–135, 155–244 e 307–313; panorami D-2, D-3, D-4, E-2, E-3, E-4.
- **Dove è il prima.** I master e i panorami sostituiti sono archiviati in `assets/seccheto-cycles/prima-solai/` con l'elenco delle pose. Per tornare indietro basta riportarli nelle cartelle `master-*-6` e `panorami` e reinstallare i pacchetti.
- **Esito.** Nelle D la fascia sparisce: 57 pose cambiano in modo visibile, fino al 5% dei pixel nella posa 209. Nelle E la fascia era appena visibile, quindi le pose cambiano al massimo dell'1% (posa 135). Le altre pose rirenderizzate differiscono solo per il rumore. I pacchetti installati sono 52 su 164, più i poster `soglia-d`, `living`, `living-e` e i sei panorami. `validate-assets.mjs` e `verify-seccheto-routes.mjs` passano su Chrome desktop e verticale per D ed E.

  ![Soggiorno D (sopra) ed E (sotto) prima e dopo](realismo/solai-prima-dopo.jpg)

### Dettagli del soggiorno D e fascia nera sopra la vetrata

- **Prima.** Il soggiorno D non aveva battiscopa, tende né binario. Sopra la vetrata del terrazzo una fascia nera attraversava il soffitto per tutta la larghezza, anche nello scroll pubblicato.
- **Cambia.** `scripts/masterplan/dettagli_interni.py`, attivato con `--dettagli soggiorno-D`, misura la stanza con raggi lanciati dall'interno e aggiunge al render battiscopa, tende in lino velato, binario e un portale di luce sulla vetrata. Il `.blend` resta invariato.
- **Causa della fascia nera.** Due solai `solai_balconi` dell'export coincidono con il soffitto del soggiorno a 8,15 m. Nella prova lo script li alzava di 3 mm; la correzione è poi passata nello scroll, vedi la voce successiva.
- **Esito.** Confronto in tre passi in [REALISMO_BLENDER.md](REALISMO_BLENDER.md#dettagli-del-soggiorno-d--secondo-passo). Lo scroll pubblicato non cambiava in questo passo.
- **Dove.** Branch `codex/higgsfield-studio`. Le immagini sono in `assets/seccheto-realismo/dettagli-D/`.

### Resa realistica Blender sulla soglia D

- **Prima.** Lo scroll di `main` usa fotogrammi Cycles a 6 campioni, 4 rimbalzi totali e 2 diffusi. Gli interni ricevono luce soprattutto da nove luci d'area che imitano il rimbalzo e da tre luci residue dell'export Cinema 4D. Le superfici CC0 usano solo la mappa colore a 1K. Quasi tutti i materiali dell'export hanno rugosità 0,55 e i metalli non sono metallici.
- **Cambia.** `scripts/masterplan/realismo_seccheto.py` rende le stesse pose con luce calcolata da Cycles (12 rimbalzi, 6 diffusi, path guiding, 128 campioni adattivi). Spegne le luci residue, riduce le luci di riempimento al 20% come pannelli di rimbalzo, applica rugosità e normali 2K di Poly Haven e rende metallici i metalli. Le regolazioni di acqua, vetri, ginestre e pendio sono spostate senza modifiche in `seccheto_route_look.py`, usato sia dallo scroll di produzione sia dalla prova.
- **Perché.** La luce finta appiattisce gli ambienti e rende la scena "da render". Gli strumenti generativi a pagamento non sono ancora disponibili e le prove AI precedenti alteravano la geometria.
- **Esito.** Prova su tre pose della soglia D: 145, 181 e 217. Pavimento e pietra acquistano grana, la luce cala in profondità e compaiono le ombre di contatto. Il limite che resta è la geometria degli interni. Tempo per fotogramma da 195 a 263 s contro 12–18 s su CPU, circa 60 ore per tutti i 967 master. Dettagli e confronti in [REALISMO_BLENDER.md](REALISMO_BLENDER.md).
- **Dove.** Branch `codex/higgsfield-studio`. Le immagini di prova sono in `assets/seccheto-realismo/`, fuori da Git, nel checkout con i sorgenti.

### Higgsfield collegato, generazioni bloccate dal piano

- **Prima.** Nessuna integrazione Higgsfield.
- **Cambia.** CLI `@higgsfield/cli` 1.2.2 e skill `higgsfield-*` installate per Claude Code. Login completato, workspace "Private" selezionato.
- **Esito.** Piano free con 10 crediti. Le generazioni da CLI rispondono `job_minimum_basic_plan_required`. Nessun credito consumato. Il prompt e il fotogramma sorgente della prima prova sono in `assets/higgsfield/01-aerea/`.
- **Costi stimati sui file reali.** GPT Image 2.6 da 0,75 a 2 crediti a immagine, Nano Banana 2.1 1,5. Kling 3.0 da fotogramma iniziale e finale 6,25 crediti per 5 s. Property Studio video 15 crediti per una bozza da 5 s, 45 per modificare 6 s di video.

### Preview dalla base di produzione

- **Prima.** Il lavoro locale era sul branch `codex/elba-landing-editoriale`, separato da `main` dal commit `e99768e` e privo della landing con le schede residenza e dello scroll Cycles.
- **Cambia.** Nuovo branch `codex/higgsfield-studio` da `main` (`97e87da`), pubblicato come Preview Vercel `dpl_jjcREeyuUFVmigdQtdF6ZYYoQj4B`. Verificati Chrome desktop 1280 × 800 e mobile 390 × 844: 82 pacchetti Cycles caricati, scroll fino all'accesso D, zero errori in console.
- **Perché.** `main` contiene la landing più completa ed è la base su cui lavorano le prove fotografiche.

### Prova WebGL sul branch precedente

- **Cambia.** Il commit `0b0586f` su `codex/elba-landing-editoriale` aggiunge alla scena WebGL un cielo come luce d'ambiente e l'occlusione ambientale a camera ferma, e rigenera sei poster esterni.
- **Stato.** Non è portato su `main`. Su `main` il WebGL compare solo con `/?confronto=1` e ha già la luce precalcolata da Blender (`seccheto-light.ts`), più completa di questa prova.

### Prova VidoGrid: volo di ritorno di D generato con l'AI (solo studio, nulla in pagina)

- **Prima.** Il volo di ritorno dal mare alla facciata è un render Blender (72 fotogrammi, `public/seccheto/piante/D-ritorno.mp4`): geometria esatta, ma aspetto da rendering.
- **Cosa si prova.** VidoGrid (vidogrid.ai) collegato a Claude come connettore MCP (`https://mcp.vidogrid.ai/mcp`). Si parte e si arriva sulle stesse pose del volo Blender, per capire se un video AI può sostituirlo o rifinirlo.
- **Come.**
  1. Ritocco realistico delle due pose con Nano Banana 2.1, 3 crediti l'una: facciata al tramonto (`D-facciata-sera.png`) e vista sul mare dalla loggia (fotogramma 1 del ritorno). Nano Banana Pro non era disponibile.
  2. Video con primo e ultimo fotogramma, 8 s:
     - Omni 1.2 Flash, 720p, 24 crediti, sui render grezzi;
     - Kling 4.0, 1080p, 208 crediti, sulle due immagini ritoccate;
     - Seedance 2.0, 1080p a 60 fps, 192 crediti, sulle due immagini ritoccate.
  3. Spesi 430 crediti su 2000.
- **Risultati.**
  - Il ritocco fotografico è un salto netto: coppi, intonaco, giardino, luci interne. Però inventa dettagli: finestre e infissi in più, porte vetrate al piano terra, un tavolo in giardino.
  - Omni ha un movimento credibile ma resta con l'aspetto da rendering.
  - Kling 4.0 sembra una vera ripresa da drone: costa, terrazzamenti di ulivi, ingresso laterale sulla villa. Arriva sulla facciata a metà clip e passa gli ultimi 4 s fermo mentre si accendono le luci.
  - Seedance 2.0 distribuisce il movimento su tutti gli 8 s, cosa più adatta allo scroll, con cipressi e tramonto rosa. A metà volo le facciate sono meno fedeli.
  - In entrambi il paesaggio a metà volo è inventato, non è il terreno reale di Seccheto.
- **Perché conta.** Per un sito immobiliare la casa deve restare quella del progetto. L'AI può dare la resa fotografica solo se si fissano bene le pose, primo e ultimo fotogramma, e si controlla che non aggiunga aperture.
- **Dove.** File nel checkout principale, cartella `assets/videogrid-prova/` (non versionata): sorgenti, ritocchi `nb21-*.png`, clip `omni-*`, `kling4-*` e `seedance2-*`, confronto `confronto-volo-D.mp4`. Niente è cambiato nel sito.

### Hero e piante rifatte con l'AI (Kling 3.0 e Nano Banana 2.1)

- **Prima.** La hero (percorsi D ed E, 534 e 433 fotogrammi) e l'esplorazione delle piante erano render Blender: facciate al tramonto, 8 viste dall'alto, 4 voli facciata → pianta, 2 voli di ritorno. Geometria esatta, aspetto da rendering.
- **Cambia.**
  1. **Pose di sosta.** Le 15 pose di sosta della hero (D 0–7, E 1–6, più la vista sul mare finale) sono ritoccate con Nano Banana 2.1, 3 crediti l'una. Il ritocco parte dalla posa Blender e tiene muri, aperture e arredi.
  2. **Tratti della hero.** Ogni tratto fra due soste è un video Kling 3.0 pro 1080p da 3 s, 39 crediti, con primo e ultimo fotogramma imposti: 8 tratti per D, 6 per E. `scripts/masterplan/monta-percorso-ai.mjs` porta ogni tratto a 72 fotogrammi e scrive master 1680 × 1240 come quelli Blender. Il packer di sempre li impacchetta (`ELBA_ROUTE_MASTERS`).
  3. **Formato verticale.** Kling esce solo in 16:9, quindi il verticale è un ritaglio centrale dello stesso fotogramma: 348 × 472 logici al posto di 456 × 620. Sono aggiornati `studySize`, il ritaglio dei poster nel packer e i segnaposto di riserva in `seccheto.module.css`. In `SecchetoReel.tsx` la scala del canvas non scende più sotto 1: con 472 di altezza il canvas non copriva lo schermo verticale.
  4. **Piante.** Facciate al tramonto e viste dall'alto serali sono ritoccate dal render Blender. Le viste di giorno sono ricavate dalla versione serale: ritoccate direttamente dal render diurno, spostavano alcuni tramezzi. I 4 voli facciata → pianta e i 2 ritorni mare → facciata sono Kling 3.0 pro. `pack-seccheto-plans.mjs` accetta `ELBA_PLANS_SOURCE` per leggere la cartella AI.
- **Allineamento.** `scripts/masterplan/allinea.py` misura con SIFT quanto un ritocco si sposta dal render. Risultati:
  - viste dall'alto: entro 1–8 px, scala 0,995–0,999, quindi stanze cliccabili e fasce dei piani restano quelle del rilievo;
  - vista aerea: entro l'1%, quindi i segnaposto restano al loro posto;
  - sosta 1: circa 12 px su 1680. La facciata delle piante è messa nella stessa inquadratura della hero, così il passaggio hero → piante resta senza salti.
- **Cosa resta Blender.** I panorami a 360°: l'AI non tiene coerente un'immagine equirettangolare, cucitura e orizzonte si rompono.
- **Diritti.** I termini d'uso commerciale degli output VidoGrid (Kling, Nano Banana) non sono ancora verificati. Vanno controllati prima della produzione.
- **Dove.** Sorgenti, ritocchi, clip e master stanno nel checkout principale, in `assets/ai-hero/` (non versionata). In pagina vanno solo pacchetti, poster e asset delle piante.

### Rilascio in produzione della versione AI

- **Prima.** In produzione c'era il percorso piante su render Blender (157af18).
- **Cambia.** Su richiesta, `main` è stato portato al commit 9194ab1, quello con hero e piante AI. Vercel ha pubblicato il deployment `dpl_HCd9RF3a4yxUfkSa8mBvGpbHPABq` su https://elba-villas.vercel.app.
- **Verifiche sulla produzione.** Tutte superate:
  - `verify-seccheto-routes` in desktop e verticale, D ed E: pose, 360°, inversione, costa, ritorno;
  - `assets/qa/plans.mjs`: PIANTE OK.
- **Ritorno indietro.** Se serve, il deployment precedente è `dpl_8h7tyQUkYRQDAmorbDUJo3F5tswD` (157af18).
- **Diritti.** Restano da verificare i termini d'uso commerciale degli output VidoGrid.

### Via la ripresa della costa: dal mare si torna subito alla facciata

- **Prima.**
  - Dopo la loggia (D) o l'affaccio (E) c'era una tappa "Costa" ("Verso il mare"): una ripresa del territorio (`costa.mp4`, `costa-scroll.webp`) in dissolvenza sul percorso.
  - Poi una seconda dissolvenza portava al volo AI di ritorno verso la facciata.
- **Cambia.**
  - La tappa è tolta da entrambe le visite in `lib/seccheto.ts`.
  - Il volo di ritorno parte dallo stesso fotogramma su cui finisce il percorso (la vista sul mare), quindi il passaggio è uno stacco invisibile, non una dissolvenza: in `SecchetoVisit.tsx` il volo è già opaco sotto il percorso, che sparisce in 0,04 tappe.
  - Il volo occupa lo scroll da `coastTiming.pose` (fine del percorso) fino all'ultima tappa.
  - Rimossi `SecchetoCoast.tsx`, `costa.mp4`, `costa-scroll.webp` e le classi CSS relative. `costa-poster.webp` resta, perché fa da sfondo alla scena WebGL di confronto.
  - `coastTiming` tiene solo i tempi che servono ancora.
  - `verify-seccheto-routes` ora controlla il volo di ritorno: fotogramma per fotogramma, avanti e indietro, e che non ci sia più nessun video della costa.
- **Perché.** La ripresa della costa era un'inquadratura di un altro mondo: interrompeva la visita. La visione è chiudere sul mare visto dalla casa e risalire in volo fino alla facciata.

### Scala → camera (D) e scala → affaccio (E) in una sola ripresa

- **Prima.** La salita era divisa in due tratti Kling da 3 s:
  - scala → pianerottolo;
  - pianerottolo → camera (D) o affaccio (E).

  Ogni tratto era vincolato a una posa del pianerottolo che non continuava la salita, così dalle scale si saltava nella stanza.
- **Cambia.**
  - Un solo video Kling 3.0 pro 1080p da 6 s, 78 crediti l'uno, per edificio. Primo fotogramma: il piede della scala. Ultimo: la camera (D) o la finestra sul mare (E).
  - La camera sale le rampe, gira al pianerottolo intermedio ed entra nella stanza senza stacchi.
  - `monta-percorso-ai.mjs` accetta `<K>-<i>-<i+2>.mp4`: una clip che copre due tratti, 144 fotogrammi. La sosta di mezzo ("Il pianerottolo") è il fotogramma a metà clip, e anche il suo poster viene da lì.
- **Dove.** Clip in `assets/ai-hero/clip/D-4-6.mp4` ed `E-4-6.mp4`. I vecchi tratti 4 e 5 restano nella stessa cartella, non più usati.

### Panorami a 360° rifatti con l'AI

- **Prima.** I 14 panorami (`public/seccheto/visita/{D,E}-{i}-360.jpg`) erano render Blender equirettangolari 2560 × 1280. Li usano:
  - il "Guarda a 360°" di ogni tappa della hero;
  - gli spot delle stanze nelle piante.

  Erano gli ultimi elementi con l'aspetto da modello 3D.
- **Prove scartate.** Tre ritagli quadrati sovrapposti, ritoccati uno per uno: la geometria regge, entro 1–1,5 px, ma i ritagli non concordano tra loro (una tenda compare in uno solo, un arco cambia forma) e la cucitura si vedrebbe.
- **Cambia.**
  - Ogni panorama è ritoccato in **una sola** immagine Nano Banana 2.1 4K, 3 crediti l'uno, 42 in tutto.
  - `assets/ai-hero/360/script/pano.py pack` aggiunge 160 px di ripetizione ai lati, così il giro dei 360° continua nel foglio, e completa il 16:9 con bordi specchiati.
  - `unpack` ritaglia il panorama e chiude la cucitura sfumando la ripetizione. Allineamento con mappa fissa: il SIFT non trova abbastanza punti dopo il cambio di materiali.
  - Come riferimento di stile, ogni panorama usa il ritocco della sua stessa tappa.
- **Limite.** Vicino ai poli, cioè guardando in verticale soffitto o pavimento, l'AI deforma la proiezione. Per questo l'inclinazione dello sguardo scende da ±69–74° a ±34° (`maxPitch = .6` in `PlanPanorama.tsx` e `SecchetoPov.tsx`). È la vista ad altezza d'occhio dei tour immobiliari.
- **Cosa cambia nei contenuti.** Le stanze restano dove sono, ma l'AI interpreta alcuni dettagli: porte in legno in E-5, rivestimento in legno in E-3, paesaggio ricostruito nelle viste aeree. La didascalia "Paesaggio e arredi indicativi" resta.
- **Dove.** Fogli, ritocchi e confronti in `assets/ai-hero/360/` (non versionata), con gli URL in `url-ai.tsv`.

### Clic sulla hero mentre le piante sono nascoste

- **Prima.** La sezione `#piante` è tirata su di uno schermo sopra l'ultima schermata della hero. Anche mentre il riquadro piante era nascosto ("waiting"), la sezione intercettava i clic nella parte bassa della hero.
- **Perché ora conta.** Senza la costa, la loggia di D (tappa 7 di 8) e il volo di ritorno cadono proprio in quel tratto: i bottoni delle tappe e di tipo D/E in basso non avrebbero risposto.
- **Cambia.** `plans.module.css`: finché il riquadro è nascosto, la sezione ha `pointer-events: none`. Quando le piante compaiono, tornano cliccabili come prima.
- **Nota sul ritorno a ritroso.** Tornando su dalle piante, il riquadro resta sopra il volo finché la sezione non è scesa di mezzo schermo, cioè 0,56 tappe. Il volo di D occupa 0,6 tappe (da 7,4 a 8), quindi a ritroso si vede quasi solo il suo inizio. Andando avanti il volo si vede tutto e le piante compaiono solo all'atterraggio. `verify-seccheto-routes` campiona il volo prima di quella soglia e aspetta la dissolvenza di 0,35 s delle piante.
- **Verifiche.** Superate:
  - `verify-seccheto-routes` in desktop e verticale, D ed E: pose, 360°, inversione, ritorno senza costa;
  - `plans.mjs`: PIANTE OK;
  - `handoff-reduced`;
  - build.

  Lo stacco tra ultimo fotogramma del percorso e primo del volo non si vede, né su desktop né su verticale.

## 17 dicembre 2026

### Primo piano di D più pieno: la seconda camera

- **Prima.** Una sola ripresa Kling da 6 s (`D-4-6.mp4`) saliva la scala e, a metà, accanto alla rampa compariva una porta che diventava direttamente la camera matrimoniale. Il pianerottolo era il fotogramma a metà ripresa. Il primo piano passava in fretta: scala, letto, loggia. Della villa si vedeva poco.
- **Cambia.**
  - Nuova tappa «La seconda camera» (indice 6) fra il pianerottolo e la camera. D passa da 8 a 9 tappe più le piante; il percorso da 534 a 606 fotogrammi (`cycleRoutes.D.last`); `coastTiming.D` si sposta di una tappa (`pose` 8,4).
  - Stanza vera del progetto: la camera da 14,4 m² a nord del pianerottolo, con la porta sul pianerottolo (x −14, y da −25,2 a −26,2) e la porta-finestra verso nord. Trovata con una sezione della scena Blender a 9,6 m. In Blender è vuota: posa `--pose` aggiunta a `realismo_seccheto.py` (camera fuori dal percorso, luce della posa 361), poi ritocco Nano Banana 2.1 con un solo letto matrimoniale contro la parete est, come nella pianta arredata.
  - Tratti: salita = prima metà di `D-4-6.mp4` (fino al fotogramma 72, la porta chiusa accanto alla rampa); pianerottolo → seconda camera e seconda camera → matrimoniale sono due riprese Kling 3.0 pro da 4 s (la porta si apre; si esce, si passa il parapetto della scala, si entra nella matrimoniale). Gli altri tratti di D scalano di un indice. Cartella di lavoro `assets/ai-hero/clip-v2`, master in `assets/ai-hero/master-v2-{D,E}`.
  - Binario WebGL (`seccheto-route.ts`): cinque chiavi per la seconda camera, le chiavi successive ricalcolate su una tappa in più.
  - Piante (`lib/seccheto-plans.json`): il primo piano D ha il punto 6 nella seconda camera; camera e loggia passano ai capitoli 7 e 8. `piante_seccheto.py` ricava i capitoli dal percorso Blender originale (`camere-D.json`): se si rigenerano le piante va rifatto questo spostamento.
  - Panorami: `D-6-360.jpg` è la seconda camera (render equirettangolare `--equirect` + ritocco AI); i vecchi 6 e 7 diventano `D-7-360.jpg` e `D-8-360.jpg`.
- **Perché.** Il passaggio dalla scala al letto era troppo veloce e mostrava poco della casa; ora il primo piano ha un percorso logico (scala, porta, stanza, uscita, camera, loggia) e una stanza in più.
- **Costo.** 3 crediti per la camera ritoccata, 112 per le due riprese Kling, 3 per il suo panorama.

### Panorami: un divano di troppo nel soggiorno E e facciate pulite dalla loggia D

- **Prima.** Nel 360° del soggiorno E l'AI aveva aggiunto in primo piano un secondo divano, uguale a quello di fondo, con tavolino e tappeto. Dalla loggia D la villa accanto aveva intonaco grigio e macchiato.
- **Controllo.** I 14 panorami confrontati uno per uno con il render Blender. Nel terrazzo D i due divani ai lati della vetrata sono nel progetto; nel vano E la panca imbottita anche. Restano.
- **Cambia.** `E-3-360.jpg` rifatto con un prompt che fissa un solo divano e il pavimento vuoto davanti alla camera, senza l'immagine di stile che conteneva il divano. `D-8-360.jpg` (ex D-7) rifatto con facciate nuove e pulite. 6 crediti.

### Le piante non si saltano più con lo scroll

- **Prima.** Atterrati sulla facciata al tramonto, le piante occupavano una sola schermata: uno scroll veloce le portava via subito e si finiva nella sezione successiva.
- **Cambia.** Con il movimento attivo la sezione `#piante` è alta 180svh e l'esploratore è `position: sticky`: dopo l'atterraggio resta fermo sullo schermo per circa 0,8 schermate di scroll, poi la pagina prosegue (`plans.module.css`). `use-handoff.ts` completa l'atterraggio se ci si ferma scendendo nell'ultimo 30 % di schermata del volo di ritorno; risalendo non trattiene mai. Con il movimento ridotto non cambia nulla.
- **Perché.** Una pausa morbida invece di un blocco: chi scorre veloce si ferma sulle piante, chi vuole proseguire prosegue.

### Produzione: pubblicata la versione con la seconda camera

- **Prima.** La produzione (`main`) era a `9194ab1`, deployment `dpl_HCd9RF3a4yxUfkSa8mBvGpbHPABq`.
- **Cambia.** Con l'OK esplicito dell'utente, `main` avanza in fast-forward a `3dc74a1`, deployment `dpl_4LrLTqZhLqph6UnuZ37ufVxkEP21`.
- **Perché.** L'utente vuole mostrare la versione attuale. I dettagli dello scroll si rifaranno con il progetto aggiornato (arredi, altre camere) dell'amico.
- **Verifica su https://elba-villas.vercel.app.** `verify-seccheto-routes` (D 15 pose, E 12, desktop e verticale), `plans.mjs` e `sosta-piante.mjs` OK. Rollback possibile su `dpl_HCd9RF3a4yxUfkSa8mBvGpbHPABq`.

### La landing come un percorso unico, in dieci capitoli

- **Prima.** Dopo la visita e le piante, le sezioni erano blocchi staccati. Usavano ancora i render e i fotogrammi vecchi (`ville-render.webp`, `dettaglio-pergolato.webp`, `primo-piano-render.webp`, `pianta.jpg`) e le facciate del modello. Non c'era un filo tra una sezione e l'altra e non c'erano dati sulle tipologie.
- **Cambia.**
  - `lib/site.ts`: nuovo `journey`, con i dieci capitoli nell'ordine della pagina: La visita, Le piante, Il progetto, Le ville, Interni e materiali, Seccheto, Il percorso, Disponibilità, Investimento, Contatti. Nel menu ci sono ora Visita e Interni; Investimento esce dal menu ma resta come capitolo.
  - `components/sections/Chapter.tsx`: `Chapter`, il numero e il nome del capitolo sopra ogni titolo, al posto delle vecchie etichette; `NextChapter`, il rimando «Prossimo · 0X» a fine sezione (Progetto, Ville, Interni, Seccheto).
  - Header: la voce del capitolo corrente si accende, con una sottolineatura, e una linea sottile in fondo all'header avanza capitolo per capitolo (`use-chapter.ts`). Su tablet il nome del capitolo compare accanto al menu. Un indicatore flottante in basso a sinistra è stato provato e scartato perché copriva il testo.
  - Progetto (03): l'immagine è la vista aerea AI della visita. Quattro numeri: 2 tipologie, 9 residenze, 86–104 m² interni e 360°. Le superfici sono calcolate dalle piante rilevate e dichiarate indicative.
  - Ville (04), «Due modi di abitare»:
    - le facciate al tramonto delle piante;
    - testi che seguono la visita attuale: le due camere di D, la doppia altezza di E;
    - una scheda con interni, camere, bagni e piani, letta da `roomsOf` (`lib/residences.ts`);
    - un link «Esplora le piante del tipo D/E» che riporta alle piante con quella tipologia già sulla facciata (`ExplorePlansLink`, evento `planHomeEvent`).
  - Interni e materiali (05): quattro materiali, tra cui «Lino e luce» per la proposta d'arredo. La galleria diventa un mosaico di cinque interni AI della visita: soggiorno D grande, seconda camera, camera, zona giorno E, loggia. Il lightbox resta. La nota «Immagini di progetto elaborate con l'AI · Arredi indicativi».
  - Seccheto (06): testo più ricco (borgo, granito, Monte Capanne) e rimando al capitolo successivo.
  - Percorso, Disponibilità, Investimento e Contatti: hanno il loro capitolo. Contatti elenca cosa contiene il dossier. Il footer riporta l'indice dei dieci capitoli.
  - Le sezioni entrano con `FadeIn`, che rispetta reduced-motion, e i margini verticali sono un po' più ampi.
- **Cosa non cambia.** Visita, piante, 360°, simulatore, form, WhatsApp e disponibilità funzionano come prima; cambia solo la loro veste. I file vecchi in `public/images/progetto/` restano nel repo, censiti in `lib/project-media.ts`: la costa serve ancora a Seccheto e al masterplan.
- **Perché.** L'utente vuole una landing con «una strada»: stile e contenuti allineati alla visita AI, senza cambiare o togliere gli strumenti principali.
- **Verifiche.**
  - `tsc` pulito e `npm run build` OK.
  - `assets/qa/percorso.mjs`: il capitolo nell'header (Progetto, Ville, Interni) e il link del tipo E, che porta le piante in cima (top 0) con «Tipo E» selezionato, a 1440 e a 390.
  - `ds-previews/section-project-media.html` aggiornato.

### Palette Seccheto e geometrie premium; via i rimandi «Prossimo»

- **Prima.**
  - Ogni sezione finiva con «Prossimo · 0X», che l'utente trova ripetitivo.
  - La palette era verde-nero freddo `#172522`, sabbia `#efe7d8`/`#f7f1e7`, oro `#e2c8a9` e verde `#42604f`, scritta come hex nelle classi. Si staccava dalle immagini AI, calde, con coppi, macchia e mare.
  - I layout erano griglie a due colonne tutte simili.
- **Cambia.**
  - Tolti `NextChapter` e tutti i suoi usi. Restano il numero di capitolo sopra i titoli, il capitolo acceso nell'header e l'indice nel footer.
  - **Palette Seccheto** come token `@theme` in `app/globals.css`, campionata con k-means da facciate, vista aerea, costa e interni: `notte`, `macchia`, `macchia-2`, `calce`, `sabbia`, `granito`, `oro`, `coppo`, `coppo-scuro`, `mare`.
    - Tutte le classi hex di sezioni, layout, form, privacy e cookie passano ai token. La hero, le piante e il masterplan mantengono i loro colori.
    - I token shadcn (`--primary`, `--accent`, `--ring`…) seguono la nuova palette.
    - Contrasti verificati AA: calce su coppo 4,6:1, coppo-scuro su calce 6,3:1, oro su macchia 9,0:1, oro su mare 6,5:1.
  - **Geometrie.**
    - Curve di livello del pendio (`components/motion/ContourLines.tsx`, SVG generato sul server) in oro, molto tenui, su Progetto, Disponibilità e footer.
    - Le ville stanno in archi da portico (4:5, `rounded-t-full`): il tipo E è sfalsato più in basso, come sul pendio, e il nome è in corsivo sull'immagine.
    - Una cornice oro sfalsata dietro la vista aerea del Progetto.
    - Le call to action sono pillole: piene in coppo (Richiedi disponibilità, Simula il tuo investimento, Invia la richiesta) oppure a filo che si riempiono al passaggio.
  - **Layout.**
    - Progetto: titolo grande «Abitare *il pendio*», testo e numeri a sinistra, immagine a destra.
    - Ville e Interni: titolo con la seconda parte in corsivo coppo.
    - Materiali: quattro campioni di colore (pietra, legno, coppo, lino).
    - Seccheto diventa il capitolo blu mare: costa a tutta larghezza, il nome che emerge sull'immagine con le coordinate (42°44′ N · 10°10′ E) e tre punti sul territorio.
    - Footer in `notte`.
  - Aggiornati `AGENTS.md`, solo la tabella della palette, e `ds-previews/foundation-colors.html`, `section-visual-rhythm.html` e `section-project-media.html`.
- **Perché.** Richiesta dell'utente: niente rimandi ripetitivi, una palette adatta al tema, geometrie e layout premium e accattivanti.

### Ville: dagli archi alle card che ruotano sulla pianta

- **Prima.** Le due tipologie stavano in archi da portico 4:5, e il tipo E era sfalsato di 7 rem più in basso. Su un laptop la card non stava intera nello schermo e all'utente gli archi non piacevano.
- **Cambia.**
  - `components/sections/ResidenceCard.tsx` (client) sostituisce gli archi. Riquadro 16:10 con il filo coppo sfalsato dietro, come la cornice del Progetto. I due tipi sono allineati, senza sfalsamento.
  - La card si inclina verso il mouse di al massimo 4–5°, con molla morbida; con il touch non si inclina. Il filo resta fermo, così si legge la profondità.
  - Il pulsante «Pianta» fa ruotare la card di 180° in 3D (1,1 s, ease in-out) e mostra il piano terra visto dall'alto, arredato (`planImage(home, "terra", "giorno")`). «Facciata» la riporta indietro.
  - Con «riduci movimento» non c'è inclinazione e la rotazione diventa una dissolvenza.
  - Specifiche e link «Esplora le piante» restano sotto la card.
- **Perché.** Richiesta dell'utente: riquadri con un effetto dinamico di rotazione, premium e non giocoso, che entrino nello schermo.
- **Verifiche.**
  - `assets/qa/ville-card.mjs`: card 558×665 a 1366×768 e a 1440×900, 358×528 a 390. Entra sempre con le specifiche; inclinazione, rotazione a metà e pianta controllate a video.
  - Con riduci movimento, opacità facciata e pianta 1/0 → 0/1.
  - `percorso.mjs` e `plans.mjs` OK. `ds-previews/` e `AGENTS.md` (riga geometrie) aggiornati.

### Ville: l'invito a girare la card

- **Prima.** La rotazione si apriva solo da un piccolo pulsante «Pianta» in alto a destra, poco visibile.
- **Cambia.** In `ResidenceCard.tsx` tutta la card è un pulsante.
  - **Mouse.** Al passaggio la foto si vela (`bg-notte/45` più sfocatura di 3 px) e si avvicina appena (scala 1,04). Al centro compare un cerchio di vetro con l'icona che ruota, il titolo in corsivo «Gira la villa» e la nota «Scopri la pianta del piano terra». Sul retro l'invito dice «Torna alla facciata».
  - **Durante il giro.** L'invito sparisce (`data-turning` per 1,1 s), così l'altra faccia arriva pulita.
  - **Touch** (`hover: none`). Non c'è velo: resta visibile la pillola «Pianta»/«Facciata» in alto a destra e il tocco sulla card la gira.
  - **Tastiera.** Il focus mostra lo stesso invito e il bordo coppo. `aria-pressed` e un'etichetta descrivono l'azione.
- **Perché.** L'utente vuole che la possibilità di girare la card sia evidente, in modo elegante.
- **Verifiche.** `assets/qa/ville-card.mjs`:
  - a 1366 e 1440 l'invito arriva a opacità 1 al passaggio del mouse e scende a circa 0 durante il giro; la pianta arriva e, col mouse ancora sopra, propone «Torna alla facciata»;
  - a 390 in modalità touch l'invito non compare, la pillola sì, e il tocco gira la card;
  - `percorso.mjs` OK.

### Produzione: pubblicata la nuova veste della landing

- **Prima.** La produzione (`main`) era a `3dc74a1`, deployment `dpl_4LrLTqZhLqph6UnuZ37ufVxkEP21`. Aveva già la seconda camera di D ma non la landing rifatta.
- **Cambia.** Con l'OK esplicito dell'utente, `main` avanza in fast-forward a `38e262a`, deployment `dpl_3rtXK6BN9Gr3nzRE4fv116BGTeDo`. Vanno online i dieci capitoli, la palette Seccheto, le curve di livello, Seccheto in blu mare e le card delle ville che ruotano sulla pianta con l'invito.
- **Verifica su https://elba-villas.vercel.app.** Tutti OK:
  - `ville-card.mjs`: a 1366, 1440 e 390 la card entra nello schermo, l'invito compare e la card gira.
  - `percorso.mjs`.
  - `plans.mjs`.
  - `sosta-piante.mjs`.
  - `verify-seccheto-routes.mjs`: D 15 pose, E 12, desktop e verticale.
- **Rollback.** Possibile su `dpl_4LrLTqZhLqph6UnuZ37ufVxkEP21`.


## 22 dicembre 2026

### Tutto il sito: nuova veste «granito e mare», struttura e testi

- **Prima.** Produzione a `38e262a`. Fondo crema, titoli in Cormorant con parole in corsivo, accento terracotta, capitoli numerati con occhielli maiuscoli, molte sezioni sottili. La visita era coperta da un velo sfocato e lo scroll restava bloccato fino al caricamento. `/tour` aveva un altro stile e distanze sbagliate (Sansone «a pochi minuti», mentre è a 11,5 km). Privacy e cookie erano segnaposto. Simulatore in una finestra a parte.
- **Cambia.**
  - **Identità.** Titoli in Marcellus, dal carattere delle iscrizioni romane: a Seccheto i Romani cavavano il granito. Testo e numeri in Commissioner. Palette granito, mare e un solo accento, `luce`, per le azioni. Via occhielli, numeri di capitolo, corsivi, frecce, dati uniti da puntini, comparse in dissolvenza a ogni sezione.
  - **Curve di livello vere.** `scripts/masterplan/curve_pendio.py` le ricava dal terreno della scena (una ogni 2 m) e scrive `lib/pendio.json`. Si disegnano entrando nel Progetto.
  - **Hero.** Il caricamento non blocca più nulla: si scorre subito sulle immagini fisse e il filmato subentra dove si trova il visitatore. Con il risparmio dati attivo restano le immagini. Si scarica solo il filmato della villa scelta, l’altro quando la si sceglie (`seccheto-reel.ts`).
  - **Piante, 360°, modello 3D.** Stesse funzioni, nuova veste e testi leggibili (minimo 12 px).
  - **Ville.** Restano il giro sulla pianta e l’invito al centro. Sotto, le stanze di ogni piano in barre alla stessa scala per D ed E.
  - **Interni.** Cinque ambienti in una fila che scorre, ognuno apre la sua vista a 360°. Quattro dettagli di materiali ritagliati dalle immagini di progetto.
  - **Seccheto.** Scala delle distanze in linea d’aria con sette luoghi (`lib/places.ts`, condiviso con `/tour`).
  - **Disponibilità.** Nove nomi grandi: ognuno porta al modulo con la residenza già scelta. Assorbe la vecchia sezione dei tempi.
  - **Simulatore.** Dentro la pagina, con la barra che mostra dove vanno i ricavi. **Ipotesi iniziali cambiate:** da 20 notti ogni mese a 850 € (circa 11% netto) a 110 notti l’anno a 600 € (2,0% netto).
  - **Modulo.** Meno campi obbligatori in vista, risposte a scelta, errori che dicono come rimediare, dati conservati se la rete cade.
  - **Pagine.** `/tour`, privacy, cookie riscritte; nuova pagina 404.
  - **SEO.** Canonical per pagina, JSON-LD, `/tour` nella sitemap, anteprima dei link in JPG da 145 KB (`scripts/og-image.mjs`; la versione PNG generata pesava 1,8 MB).
  - **Pulizia.** Tolti i componenti, i font e le anteprime del design system non più usati. `AGENTS.md` e `ds-previews/` aggiornati; il caricamento su Claude Design non è disponibile da questa sessione.
- **Perché.** Richiesta dell’utente: migliorare tutto il sito, visivo, UI, UX, grafica e struttura, il più possibile. Gli strumenti principali restano.
- **Verifiche** (build di produzione in locale). tsc, eslint, `npm run build`.
  - `verify-seccheto-routes.mjs`: D 15 pose, E 12, desktop e verticale. `verify-seccheto-loading.mjs` riscritto: scroll libero durante il caricamento, filmato che riprende sul posto, «Riprova», riduci movimento. `plans.mjs`, `sosta-piante.mjs`, `percorso.mjs`, `ville-card.mjs`, `validate-assets.mjs`.
  - `assets/qa/funzioni.mjs` (nuovo, gli invii sono simulati): modulo, simulatore, cinque viste a 360°, distanze, menu da tastiera. axe WCAG 2.1 AA su sei pagine e formati: nessun problema.
  - Spostamenti di layout scorrendo tutta la home: da 0,034 a circa 0,002 su desktop e da 0,101 a circa 0,003 su telefono. Peso in locale, a parità di misura: da 72 a 41 MB su desktop, da 33 a 20 MB su telefono, grazie al filmato singolo.
- **Rete, dopo la prima Preview.** Chi apriva una pianta si contendeva la linea con il filmato della visita. Ora il filmato si ferma quando è coperto dalle piante e riprende tornando indietro; le pose già superate da uno scroll veloce non si scaricano più. A 20 Mbit/s (`assets/qa/precedenza.mjs`), andando subito alle piante: pezzi scaricati nel frattempo da 17 a 0, pianta aperta da 4,7 s a 2,9 s.
- **Da confermare con lo studio.** Numero di residenze e nomi, bagni, testo privacy, numero di telefono, didascalia della foto della costa (fotogramma del video di progetto, con le ville simulate sul pendio).

## 24 dicembre 2026

### Tutta la pagina: continuità, nove ville sulle linee del pendio, calcolo dell’investimento

- **Prima.** Preview a `1444980`, produzione a `38e262a`. I nove nomi delle ville in corpo grande, uno dopo l’altro. Sezioni quasi tutte su grigi simili, con titoli e margini diversi fra visita, piante e resto. Il simulatore era una sezione minore, «Se la affitti quando non ci sei», con notti e prezzo medio e una percentuale del prezzo.
- **Cambia.**
  - **Metodo.** Due giri di agenti in sola lettura: prima direzione artistica, uso e investimento; poi, sulla build finita, due revisori che non conoscevano le scelte fatte.
  - **Ritmo.** Scene fotografiche a tutta larghezza alternate a blocchi calmi. Nuovo ordine: Visita, Piante, Progetto, Interni, Ville, Nove ville, Seccheto, Investimento, Domande, Contatti. `.titolo-scena` solo sopra una foto. Le curve del pendio tornano come motivo.
  - **Nove ville.** Foto aerea che sfuma nel blu; nomi piccoli, ognuno su una linea del pendio (`lib/slope-lines.ts`). Passando sopra, la linea si accende. Come sulle carte, le linee si interrompono attorno ai nomi. La nota dice che i nomi sono provvisori e che la posizione non indica quella delle ville.
  - **Progetto.** Foto della loggia con il titolo nel cielo e la vista a 360°.
  - **Ville.** Facciate sul blu, rapporto 16:9 come le piante, che prima erano tagliate. Sul retro la pianta resta scoperta: prima il velo la copriva finché il mouse era sopra. Tolte le barre delle superfici, che ripetevano le piante.
  - **Seccheto.** Foto a tutto schermo e scala delle distanze sopra.
  - **Calcola il tuo investimento.** Settimane affittate e per sé in tre stagioni, affitto a settimana, prezzo, mutuo, IVA, cedolare. Grafico degli affitti settimana per settimana contro le spese dell’anno. Confronto con e senza mutuo. Ipotesi dichiarate sotto. Nessuna percentuale di rendimento. «Chiedi il dossier con questi numeri» scrive lo scenario nel messaggio.
  - **Modulo.** In testa la villa scelta, con «Togli la scelta»; i link portano al modulo, non al titolo.
  - **Viste a tutto schermo.** Indietro del browser le chiude invece di lasciare la pagina, e la pagina dietro non scorre (`use-overlay.ts`).
  - **Allineamenti.** Testata, visita, piante e sezioni hanno lo stesso margine sinistro a ogni larghezza. Bersagli di almeno 40 px. Sul telefono «Dossier» sta nella testata.
  - **Correzione.** Le linee vengono dal terreno del modello dello studio, non da un rilievo: un testo di lavoro diceva «quote reali» e «ogni otto metri».
- **Perché.** Richiesta dell’utente: nomi delle ville brutti in fila, continuità e tono premium in tutta la grafica, sezione dedicata al calcolo dell’investimento, agenti dedicati, niente al caso.
- **Fonti fiscali del calcolo** (da ricontrollare a gennaio con la legge di bilancio): cedolare 21% e 26% e massimo due case dal 2026 (agenziaentrate.gov.it, «Le locazioni brevi e la cedolare secca»), IVA 10% o 22% dal costruttore (informazionefiscale.it), imposta sul mutuo 2% (cosedicasa.com), IMU (idealista.it). Tariffe a settimana, gestione e costi fissi sono ipotesi: non ho trovato dati affidabili sull’Elba.
- **Dalla seconda revisione.** Calcolo: niente tagli sotto i 360 px, frasi corrette in ogni caso («l’8%», «l’80%»), mai «100%» se manca qualcosa, settimane contate come nel grafico. Messaggio del dossier con IVA, cedolare e tariffe; lo scenario ritoccato a mano viene sostituito, non duplicato; il limite passa a 2500 caratteri. Il fuoco da tastiera entra nella pianta dopo il volo e torna al suo posto dopo Indietro. Camere e bagni dichiarati indicativi. Anteprime dei link proprie per `/tour`, privacy e cookie. `CALCOLI_SIMULATORE.md` descrive il conto attuale.

### Corretto un errore che poteva sostituire l’intera pagina

- **Prima.** Saltando in basso appena aperta la pagina, a volte il sito mostrava «This page couldn’t load». Un fotogramma può portare un tempo precedente allo scroll che lo ha chiesto: la posizione della visita diventava negativa e la tappa non esisteva. Presente da `d9150fc`, quindi **anche nella produzione attuale** `38e262a`.
- **Cambia.** `use-seccheto-journey.ts` non torna mai indietro nel tempo; `SecchetoVisit.tsx` limita la tappa anche verso il basso.
- **Verifica.** `assets/qa/orologio.mjs` forza il ritardo: la produzione si rompe, la nuova build regge. `assets/qa/caccia.mjs`, aperture con processore rallentato e salti casuali: prima della correzione l’errore è comparso, dopo 0 su 38.

### Linee lente: la visita si apre sempre, le piante non aspettano

- **Prima.** Ogni pezzo del filmato della visita aveva 15 secondi in tutto per arrivare: a 5 Mbit/s o meno veniva scartato e la visita non partiva mai (**succede anche nella produzione attuale** `38e262a`, provato). Saltando alle piante, cinque pezzi del filmato già coperto (circa 11 MB) continuavano a occupare la linea; il volo verso la pianta si chiedeva solo passando il mouse su un piano e la pianta aspettava il volo per intero, sulla Preview da 11 a 19 secondi.
- **Cambia.** `seccheto-reel.ts`: il pezzo si abbandona solo se la linea tace per 15 secondi; quando la visita è coperta i download in corso si fermano e riprendono al ritorno, o dopo 6 secondi quelli che servono ad aprirla. `PlanExplorer.tsx`: i due voli della villa scelta si scaricano appena la facciata è in vista. `PlanFrame.tsx`: se il volo non parte entro 1,8 secondi, la pianta si apre in dissolvenza. Immagini, pose e tempi della visita non cambiano.
- **Verifica**, linea simulata in locale. `visita-lenta.mjs`: visita pronta in 12, 22 e 37 secondi a 10, 5 e 3 Mbit/s (telefono 6, 11 e 17). `volo.mjs`: a 20 e 50 Mbit/s il volo parte anche con un clic dopo un secondo; a 5 si entra in dissolvenza. `ritorno-visita.mjs`: sette andate e ritorni a metà caricamento, la visita riprende sempre.

### Verifiche del 24 dicembre (build di produzione in locale)

- `conto.mjs` (nuovo): 20.000 scenari casuali ricalcolati a parte, nessuna differenza.
- `funzioni.mjs`: modulo, calcolo, Indietro, margini a sei larghezze, viste a 360°, menu; axe WCAG 2.1 AA senza problemi su sei pagine e formati.
- `seconda.mjs` (nuovo): una prova per ogni difetto della seconda revisione. `fuoco-menu.mjs`, `scena-uso.mjs`, `plans.mjs`, `sosta-piante.mjs`, `percorso.mjs`, `ville-card.mjs`, `errori.mjs`, `validate-assets.mjs`.
- `verify-seccheto-routes.mjs`: D 15 pose, E 12, desktop e verticale. `verify-seccheto-loading.mjs`.
- **Non provato.** Safari e iPhone reali, consegna effettiva delle email.
- **Da confermare con lo studio.** Oltre ai punti del 22 dicembre: titolare e tempi di conservazione per la privacy, ipotesi del calcolo.
