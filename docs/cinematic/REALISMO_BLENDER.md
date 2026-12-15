# Seccheto · Resa realistica in Blender

Metodo gratuito per portare lo scroll Cycles verso la fotografia, senza servizi a pagamento. Si parte dalle stesse pose dello scroll, dalla stessa scena dello studio e dalle stesse finiture. Il campione è la tratta della soglia D, pose 145–217 del percorso D: terrazzo, soglia e soggiorno.

![Soglia D alle pose 145, 181 e 217: produzione a sinistra, prova realistica a destra](realismo/soglia-d-prima-dopo.jpg)

I PNG a piena risoluzione sono in `assets/seccheto-realismo/prima-D/` e `dopo-D/`, fuori da Git, nel checkout con i sorgenti.

## Cosa c'era prima

| Aspetto | Scroll di produzione (`render_seccheto_routes.py`) |
|---|---|
| Campioni e rimbalzi | 6 campioni, 4 rimbalzi totali, 2 diffusi e 2 lucidi, denoiser |
| Luce degli interni | Cielo fisico e sole, più nove luci d'area che imitano il rimbalzo (vetrate, soffitti, scale) e tre luci residue dell'export Cinema 4D |
| Superfici | Sei superfici CC0 di Poly Haven, solo mappa colore 1K moltiplicata sul colore e usata come rilievo |
| Materiali dell'export | Rugosità 0,55 uniforme su quasi tutto. Alluminio, acciaio e rame non metallici |
| Tempo | Circa 12 s per fotogramma da 840 × 620 su CPU |

## Cosa cambia nella prova

`scripts/masterplan/realismo_seccheto.py` applica prima le stesse funzioni dello scroll (`style` e `route_look`), poi:

1. **Luce calcolata.** 12 rimbalzi, 6 diffusi, 4 lucidi, 12 di trasmissione. Path guiding attivo, 128 campioni adattivi con soglia 0,015, denoiser con prefiltro accurato.
2. **Luci finte.** Le tre luci residue dell'export sono spente. Le luci di riempimento restano al 20% come pannelli di rimbalzo fotografici (`--fill`). La lampada del soggiorno resta, perché è una sorgente vera della scena.
3. **Esposizione.** AgX invariato. Esposizione da −0,48 a +1,1 (`--exposure`), come in una fotografia d'interni esposta per l'ambiente.
4. **Superfici PBR 2K.** Rugosità e normali da Poly Haven sulle stesse famiglie di materiali già trattate: calce e intonaco esterno, rovere e betulla, lini, travertino e grès. Le mappe sono in `assets/seccheto-realismo/pbr/`.
5. **Metalli.** Alluminio, acciaio e rame diventano metallici con rugosità 0,3, gli anneriti 0,42.

Le regolazioni di acqua, vetri, ginestre e pendio sono state spostate senza modifiche da `render_seccheto_routes.py` a `seccheto_route_look.py`. Lo scroll di produzione produce gli stessi fotogrammi di prima, salvo la correzione dei solai descritta più avanti.

## Esito

- **Migliora.** Grana del legno a pavimento e della pietra del tavolino, ombre di contatto sotto divano e tavolino, luce che cala verso il fondo della stanza, metalli che riflettono.
- **Resta da "render".** Stanza a parallelepipedo con pareti lisce, niente battiscopa, telai delle porte, spalle delle finestre o tende. Arredi semplici e pochi oggetti. Senza le luci di riempimento l'interno è scuro: la vetrata da sola non basta per una foto d'interni luminosa. Il vetro non è colorato: trasmette il 96–98%.
- **Costo.** Da 195 a 263 s per fotogramma contro 12–18 s, su Ryzen 5 PRO senza GPU dedicata. I due percorsi contano 967 master (534 D e 433 E). Il master 840 × 620 contiene già i ritagli desktop e verticale, quindi servono circa 60 ore di CPU sulla macchina locale.

## Dettagli del soggiorno D · secondo passo

![Soglia D alle pose 145, 181 e 217: produzione, primo passo e dettagli](realismo/soglia-d-tre-passi.jpg)

Da sinistra: scroll di produzione, primo passo (luce e materiali), secondo passo con i dettagli. `scripts/masterplan/dettagli_interni.py` aggiunge gli elementi al momento del render e non salva nulla nel `.blend`. Ogni stanza si descrive in `ROOMS` con un punto interno, la quota del pavimento e quella del soffitto: il soggiorno D è a 5,45 m e 8,15 m. Lo script misura il resto lanciando raggi dal punto interno, oltre gli arredi.

| Elemento | Come è ricavato |
|---|---|
| Battiscopa in calce, 7,5 × 1,4 cm | A 4 cm da terra, un raggio ogni 2 cm lungo ogni parete. Il battiscopa nasce solo dove il raggio incontra muro, quindi vano scala, passaggi e vetrata restano liberi |
| Tende in lino velato | Due teli da 72 cm a pieghe irregolari, raccolti ai lati della vetrata più larga, dal binario a 1 cm dal pavimento. Il lino lascia passare il 22% della luce e ne diffonde un altro 45% |
| Binario a soffitto | Profilo brunito da 3 cm, 50 cm oltre la vetrata per lato |
| Portale di luce | Rettangolo Cycles sulla vetrata. Non aggiunge luce: indica al calcolo da dove entra il cielo e riduce il rumore |
| Solai del balcone | L'export lascia otto solai `solai_balconi` (quattro per tipologia) nello stesso piano dei soffitti interni: 8,15 m nelle D, 7,65 m nelle E. Le facce coincidenti intrappolano la luce e producono la **fascia nera sopra la vetrata**. `seccheto_route_look.separate_slabs` alza di 3 mm solo il loro intradosso, in ogni render: scroll di produzione, panorami e prove |

Con `--dettagli soggiorno-D` lo stesso comando del primo passo aggiunge questi elementi. Tempo per fotogramma da 189 a 246 s, come il primo passo.

## Tutto il percorso D ed E · terzo passo

**Prima.** Il passo realistico copriva tre pose del soggiorno D, con un'esposizione fissa di +1,1 che bruciava le pose esterne.

**Cosa cambia.**

| Parte | Cosa fa | Dove |
|---|---|---|
| Cinque stanze | Soggiorno D, piano superiore D, soggiorno E, piano superiore E e stanza finale E. Il punto interno di ogni stanza viene dalle camere dei percorsi. Soffitto e testa della vetrata sono misurati con raggi. | `ROOMS` in `dettagli_interni.py` |
| Battiscopa condiviso | Quando due stanze vedono la stessa parete, il battiscopa è posato una sola volta. | `unlaid()` |
| Tende solo dove servono | Le tende vengono saltate in tre casi: la scena ne ha già una (piano superiore D), una camera del percorso passa a meno di 45 cm da un pannello, o la stanza le esclude (stanza finale E, per non coprire l'ultima vista sul mare). Senza vetrata vera, come nel soggiorno E a doppia altezza, non si aggiunge nulla. | `clear_of_route()`, `"tende": False` |
| Esposizione che segue il percorso | Fuori resta quella della scena (−0,48); dentro sale a +1,1, come un operatore che apre il diaframma. Una posa conta come interna se un solaio interno o un tetto sta entro 7 m sopra la camera; balconi e pergole non contano. Il valore è mediato su ±18 pose, cioè 0,75 s. | `exposures()` in `realismo_seccheto.py` |
| Render riprendibile | `--frames 1-534` accetta intervalli. Le immagini già complete vengono saltate. Ogni posa viene scritta in un file temporaneo e rinominata solo alla fine. | `realismo_seccheto.py` |
| Alta definizione | `--scale 2` produce master da 1680 × 1240. | `realismo_seccheto.py` |

![Prima e dopo su E 217, E 433 e D 400](realismo/percorsi-d-e.jpg)

**Nitidezza.** A destra un master a 1680 × 1240; a sinistra un master a 840 × 620 ingrandito al doppio, come fa oggi il browser. Bordi delle scale, tessuto del divano e venature della lampada sono la differenza che si vede in pagina.

![Ingrandimento contro alta definizione](realismo/nitidezza-1x-2x.jpg)

**Tempi misurati sulla CPU di sviluppo** (Ryzen 5 PRO, 15 GB):

| Impostazione | Posa D 181 |
|---|---|
| Produzione, 840 × 620 | 12–18 s |
| Realismo 16 campioni, 840 × 620 | 15–26 s |
| Realismo 16 campioni, 1680 × 1240 | 85–122 s |
| Realismo 32 campioni, 1680 × 1240 | 245 s |
| Realismo 64 campioni, 1680 × 1240 | 378 s |

A 16 campioni e risoluzione doppia, il denoiser tiene. Su otto pose consecutive (D 181–188), la variazione media tra un fotogramma e il successivo, misurata a 840 × 620, è 5,07 contro 4,85 della produzione. Su una parete piatta è 2,01 contro 2,06. Il film non sfarfalla più di prima.

**Peso.** Un fotogramma desktop a risoluzione doppia pesa circa 29 KB in WebP q80, contro 14 KB a q86 a risoluzione semplice. I pacchetti dei percorsi passerebbero da circa 42 MB a circa 85 MB in tutto (desktop più verticale), e il browser ne scarica uno solo dei due formati.

## Riprodurre

```powershell
$env:ELBA_STUDIO_PROJECT = '<checkout con assets/>'
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$scene = Join-Path $env:ELBA_STUDIO_PROJECT 'assets/seccheto-integrale/Seccheto-atelier.blend'
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/realismo_seccheto.py -- --baseline --frames 145 181 217
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/realismo_seccheto.py -- --frames 145 181 217
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/realismo_seccheto.py -- --dettagli soggiorno-D --out dettagli-D --frames 145 181 217
# Tutto il percorso, cinque stanze, alta definizione, riprendibile
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/realismo_seccheto.py -- --dettagli tutte --scale 2 --samples 16 --out hd-D --frames 1-534
& $blender -b --disable-autoexec $scene --python-exit-code 1 -P scripts/masterplan/realismo_seccheto.py -- --route E --dettagli tutte --scale 2 --samples 16 --out hd-E --frames 1-433
```

`--baseline` scrive in `prima-D/` con le impostazioni di produzione, la prova in `dopo-D/`. `--route E` lavora sul percorso E. `--fill` ed `--exposure` regolano pannelli di rimbalzo ed esposizione. `--samples` abbassa i campioni per le bozze (24 bastano per controllare la geometria in circa 35 s), `--out` sceglie la cartella. Per scaricare di nuovo le mappe usare l'API `https://api.polyhaven.com/files/<id>` con le voci `Diffuse`, `Rough` e `nor_gl` a 2K.

| Superficie | Asset Poly Haven (CC0) |
|---|---|
| Calce e intonaco esterno | [white_plaster_02](https://polyhaven.com/a/white_plaster_02) |
| Rovere, betulla, noce | [oak_veneer_01](https://polyhaven.com/a/oak_veneer_01) |
| Lini e tessuti | [rough_linen](https://polyhaven.com/a/rough_linen) |
| Travertino, lastre, grès | [marble_rock_01](https://polyhaven.com/a/marble_rock_01) |

## Prossimi passi, in ordine di effetto

1. **Render completo D ed E.** 967 master. A 1680 × 1240 e 16 campioni sono circa 20–25 ore di CPU su questa macchina; a 840 × 620 circa 5 ore, ma senza guadagno di nitidezza. Il lavoro si può dividere tra più macchine passando gruppi di pose con `--frames`. [SheepIt](https://www.sheepit-renderfarm.com/) è gratuita in cambio di tempo di calcolo prestato; prima di usarla, verificare quale versione di Blender supporta.
2. **Installazione.** Con master doppi, impostare `routeDensity = 2` in `lib/seccheto-study.ts` e lanciare `ELBA_ROUTE_MASTERS=<cartella>/{k} node scripts/masterplan/pack-seccheto-routes.mjs --install`. Il packer usa la cartella `web-x2`, separata da quella attuale.
3. **Caricamento progressivo.** Con pacchetti più pesanti, scaricare prima i fogli intorno alla posizione corrente invece di attendere tutti i fogli.
4. **Luce di finestra.** Con il portale attivo, provare a ridurre ancora le luci di riempimento.
5. **Vegetazione fuori dalle finestre.** Le chiome viste dagli interni decidono quanto è credibile l'affaccio.
