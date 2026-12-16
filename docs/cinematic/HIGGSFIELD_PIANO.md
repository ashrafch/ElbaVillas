# Seccheto · Progetto dell'esperienza finale con Higgsfield

Obiettivo: arrivare alla regia del video di riferimento. È una registrazione Instagram da 24 s, ad uso interno, conservata in `docs/cinematic/references/river-park-reference.mp4` sul branch `codex/elba-landing-editoriale`. Le sue fasi sono vista aerea del complesso, avvicinamento a un edificio, pianta arredata vista dall'alto, interni e ritorno al complesso, tutte guidate dallo scroll e con schede sovrapposte. Per Seccheto si aggiungono la scelta fra D ed E, la pianta di **ogni piano con ogni stanza arredata** e l'esplorazione degli interni stanza per stanza.

Questo documento è il progetto. Si esegue quando il workspace Higgsfield ha un piano a pagamento: oggi è free e le generazioni sono bloccate, vedi [REGISTRO.md](REGISTRO.md). Fino ad allora le stesse fasi avanzano in Blender con il metodo di [REALISMO_BLENDER.md](REALISMO_BLENDER.md).

## Principio

Il modello dello studio decide la geometria, Higgsfield decide il realismo. Ogni immagine o clip parte da un fotogramma Cycles o da una pianta renderizzata alla stessa posa. Entra nel sito solo se tetti, serramenti, terrazze, scale, muri e arredi coincidono con il modello all'inizio, a metà e alla fine. Le prove precedenti con Veo, Kling e HappyWan hanno inventato archi, pietra, piscine e una villa isolata: per questo ogni consegna ha un confronto a posa fissa.

Il sito continua a guidare tutto con una sola coordinata di scroll. Le clip approvate diventano fotogrammi WebP nei pacchetti dello scroll, con la stessa pipeline di `pack-seccheto-routes.mjs`. Nessun video gira da solo: lo scroll sceglie il fotogramma, in avanti e all'indietro.

## Struttura dell'esperienza

| # | Fase | Cosa vede il visitatore | Sorgente geometrica | Higgsfield |
|---|---|---|---|---|
| 1 | Complesso | Drone sul pendio, nove ville, mare in fondo | Posa aerea comune, frame 1 | Ritocco foto dei due capi, video tra i due |
| 2 | Scelta | Marker D ed E sui tetti, scheda della tipologia | Stessa posa, marker proiettati dal modello | Nessuno: interfaccia del sito |
| 3 | Avvicinamento | Discesa verso la facciata scelta | Pose 1–73 del percorso | Video da fotogramma iniziale e finale |
| 4 | Pianta | Il tetto si solleva, poi vista dall'alto del piano terra arredato, poi del primo piano | Nuova camera ortogonale sopra il gruppo, tetti `D-tetto` ed `E-tetto` nascosti, solaio superiore tagliato | Ritocco della pianta, video di transizione facciata → pianta e piano terra → primo piano |
| 5 | Stanze | Selezione di una stanza sulla pianta, poi discesa all'altezza degli occhi | Pose interne esistenti più nuove pose per stanza | Ritocco dei capi, video per tratta |
| 6 | Interni continui | Soglia, soggiorno, scala, camera, loggia | Pose 145–534 D, 145–433 E | Video per tratta da 5 s |
| 7 | Affaccio | Loggia D e vano superiore E verso la costa | Ultime pose, poi «Ripresa del territorio» | Solo luce, il mare resta la ripresa reale |
| 8 | Ritorno | Risalita al complesso e alla landing | Pose aeree | Riuso della fase 1 al contrario |

## La pianta arredata di ogni piano

È la parte nuova rispetto al sito attuale e la più delicata, perché vende gli spazi.

1. **Rilievo.** Dal FBX si estraggono per D ed E i contorni dei vani ai due livelli: D da 5,45 m e 8,65 m, E da 4,95 m e 8,15 m. Servono la pianta numerata e le destinazioni d'uso dello studio. Finché mancano, i vani si chiamano per posizione («vano sul terrazzo», «vano superiore») e le schede lo dichiarano.
2. **Arredo in Blender.** Ogni stanza riceve arredi con ingombri misurati: divano, tavolo e sedie, letto e comodini, cucina dove prevista. I passaggi restano liberi, almeno 80 cm davanti a porte e scale. Gli arredi esistenti di D sono la base. Per E si completano.
3. **Render della pianta.** Camera ortogonale dall'alto, taglio a 1,2 m sopra il pavimento del piano, muri tagliati in tinta chiara, sole radente del tardo pomeriggio per le ombre degli arredi. Un render per piano, 2048 px sul lato lungo, più un'etichetta per stanza ricavata dal rilievo.
4. **Ritocco Higgsfield.** Modifica d'immagine sulla pianta renderizzata, con il prompt «Pianta» qui sotto, per pavimenti, tessuti, legno e luce più reali. Il confronto al 50% di opacità deve mostrare un solo bordo per muro, porta, scala e arredo.
5. **Transizione.** Video da fotogramma iniziale e finale dalla facciata (posa 73) alla pianta del piano terra, con il tetto che si apre. Un secondo video dal piano terra al primo piano.
6. **Interazione nel sito.** Sulla pianta ogni stanza è un'area selezionabile, da tastiera e al tocco, che porta la camera alla posa interna di quella stanza. Le aree si proiettano dalle coordinate del rilievo, non dall'immagine.

### Stato al 16 dicembre: pronto per il ritocco

I passi 1, 2, 3 e 6 sono fatti in Blender e nel sito: le stanze senza mobili hanno l'arredo proposto da `arredo_stanze.py` (cucine, camere, bagni). Mancano i passi 4–5, che sono il lavoro Higgsfield.

| Sorgente per Higgsfield | Dove | Cosa diventa |
|---|---|---|
| Vista dall'alto, giorno, 1920 × 1080 | `assets/seccheto-piante/{D,E}-{terra,primo}-giorno-alto.png` | Ritocco con il prompt «Pianta», stessa inquadratura. Si sostituisce in `public/seccheto/piante/` rilanciando `pack-seccheto-plans.mjs` |
| Vista dall'alto al tramonto, faretti accesi | `assets/seccheto-piante/{D,E}-{terra,primo}-sera-alto.png` | Stesso ritocco con «warm evening, recessed lights on, dusk outside». Il cursore giorno/sera del sito fonde le due immagini |
| Contorni, superfici e punti di vista | `assets/seccheto-piante/piante.json` → `lib/seccheto-plans.json` | Restano validi finché il ritocco non sposta muri o inquadratura: il controllo al 50% di opacità è obbligatorio |
| Vista 360° di ogni stanza | `public/seccheto/visita/{D,E}-{n}-360.jpg` | Ritocco equirettangolare o rigenerazione da Higgsfield con la stessa posa; la bussola usa l'orientamento della posa nel JSON |
| Facciata dell'arrivo | `public/seccheto/visita/facciata-{d,e}[-verticale].jpg` | Prompt «Fotogramma esterno», luce del tramonto come nella reference |
| Facciata al tramonto e volo verso ogni piano | `assets/seccheto-piante/{D,E}-facciata-sera.png`, `volo-{D,E}-{terra,primo}/` | Ritocco della facciata con lo stesso prompt dell'esterno. Il volo è già un video Blender: con `kling_o3_flf` dal primo all'ultimo fotogramma si può rigenerare più realistico, mantenendo gli stessi due capi |

Arredi dello studio: soggiorno e camera di D, soggiorno di E. Tutti gli altri sono proposti e le destinazioni «indicative» del sito (cucina, bagno, seconda camera) vanno confermate dallo studio. Il ritocco deve conservare posizione e ingombro di ogni pezzo; armadi e dispensa nel render sono alti 1,2 m solo per la lettura della pianta.

## Impostazioni e prompt

Prima di ogni generazione: `higgsfield generate cost <modello> ...` con gli stessi parametri. Ogni risultato si salva in `assets/higgsfield/<fase>/`, con un file `.txt` accanto che indica sorgente, modello, prompt, costo e data.

| Uso | Modello | Note |
|---|---|---|
| Ritocco di un fotogramma o della pianta | `gpt_image_2_6` qualità high, oppure `nano_banana_2_1` | Provare entrambi sulla prima immagine e scegliere quello che conserva meglio i bordi |
| Video fra due pose vicine | `kling_o3_flf` (Kling 3.0 da fotogramma iniziale e finale) | 5 s, stessa focale ai due capi |
| Tratte chiave della facciata e dell'aerea | `realtor_studio_video` in modalità `omni_reference` con `--draft` | Bozza prima della versione finale |
| Ritocco di una tratta già renderizzata | `realtor_studio_video` in modalità `video_edit` | La geometria segue il video sorgente. È l'opzione più costosa |

**Fotogramma esterno**

```text
Photographic retouch of the uploaded architectural render of a real residential project on Elba, Tuscany. Keep the exact crop, camera, perspective and composition. Keep every building, roof ridge, solar panel, window, balcony, terrace, stair, retaining wall and path exactly where it is. Do not add, remove or merge any building, pool, road or shoreline. Make it a real photograph in warm late-afternoon Mediterranean light: real terracotta tiles with subtle weathering, lime plaster with fine texture, natural contact shadows, dry maquis, olive trees and holm oaks at the same positions. Natural exposure, restrained colours.
```

**Interno**

```text
Photographic retouch of this exact interior render, same angle and lens. Keep all walls, openings, stairs, glazing, furniture positions and dimensions. Make oak, linen, travertine and plaster tactile, with soft window light, natural contact shadows and believable reflections. Premium editorial interior photography, natural exposure. No new windows, furniture, decorations or room changes.
```

**Pianta**

```text
Photoreal top-down architectural cutaway of this exact floor plan render. Keep the camera, scale, cut plane and the position of every wall, door opening, stair, terrace edge and piece of furniture. Render real materials: oak and stone floors, linen upholstery, beds with soft linen, rugs with visible weave, soft shadows from low late-afternoon sun. Keep walkways and stairs clear. No new rooms, furniture, labels, pools or garden changes.
```

**Video fra due pose**

```text
One continuous stabilized camera move between the two supplied frames of the same Seccheto villa, at the same focal length. Keep every architectural edge, opening, railing and piece of furniture fixed in place while the camera moves. Gentle breeze in existing foliage only, consistent sunlight. No cuts, orbit, new architecture, people, pools or sea changes.
```

## Budget

Stime sui costi verificati con la CLI il 15 dicembre 2026, per una versione completa D ed E.

| Voce | Quantità | Crediti |
|---|---|---:|
| Ritocco dei capi di tratta, 2 formati, 2 tentativi | circa 104 immagini | ~160 |
| Piante arredate, 4 piani, 2 tentativi | 8 immagini | ~16 |
| Video tra pose, 13 tratte più 3 transizioni della pianta, 3 tentativi, desktop | ~48 clip da 5 s | ~300 |
| Stesse clip in verticale | ~48 clip | ~300 |
| Bozze Property Studio su aerea e facciate | ~6 | ~90 |
| **Totale** | | **~870** |

Il piano Plus da 1.200 crediti copre una versione completa con margine per le correzioni. I crediti non passano al mese successivo.

## Ordine di lavoro

1. Ritocco della posa aerea: confronto dei due modelli di immagine.
2. Video aerea → facciata D, poi confronto all'inizio, a metà e alla fine.
3. Pianta del piano terra D arredata in Blender, ritocco Higgsfield, aree delle stanze nel sito.
4. Tratta soglia → soggiorno D, la stessa usata per la prova Blender, per confrontare i due metodi.
5. Estensione a tutte le tratte D, poi E, poi i formati verticali.
6. Preview Vercel con verifica dello scroll nei due sensi, del cambio D/E durante il movimento, delle alternative senza WebGL e con movimento ridotto, e del peso dei pacchetti rispetto all'attuale.

## Cosa serve dallo studio

Pianta numerata con destinazioni d'uso dei vani ai due piani di D ed E, conferma degli arredi proposti e delle aperture percorse dalla camera. Senza questo materiale le piante restano «studio di arredo» e le schede lo dichiarano. Prima di pubblicare clip generate, verificare nei termini Higgsfield l'uso commerciale per il piano attivo.
