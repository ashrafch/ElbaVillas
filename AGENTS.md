# AGENTS.md

Guida tecnica per agenti AI e sviluppatori che lavorano su Elba Luce Villas.
Per la gestione degli asset visuali, leggere anche `ASSET_GUIDE.md`.

---

## Project Overview

Elba Luce Villas è una landing page editoriale premium per un complesso di ville esclusive sull'Isola d'Elba.

Obiettivi principali:

- Presentare architettura, natura, location, lifestyle e potenziale di investimento.
- Raccogliere lead qualificati via form email.
- Restare deployabile su Vercel senza backend complesso.
- Mantenere il codice modulare, tipato e facilmente estendibile.

L'identità visiva è: lusso sobrio, mediterraneo, editoriale, architettonico, spazioso e calmo.

---

## Stack

Next.js 16 App Router · TypeScript · Tailwind CSS v4 · shadcn/ui (base-nova) · Framer Motion 12 · React Hook Form · Zod · lucide-react · next/image · Resend (email) · Vercel

Non aggiungere database, auth, admin area o CMS a meno di richiesta esplicita.

---

## Architecture

```
app/
  page.tsx            ← composizione pagina (server component)
  layout.tsx          ← root layout, metadata, font
  globals.css         ← design tokens CSS, keyframe animations
  api/lead/route.ts   ← POST endpoint form lead
components/
  layout/             ← Header, MobileMenu, Footer, SectionLinks, TextPage (pagine di testo)
  masterplan/         ← visita cinematografica della hero, viste a 360°, modello 3D
  plans/              ← esploratore delle piante
  sections/           ← le altre sezioni della homepage
  simulator/          ← calcolo dell’investimento: scelte, stagioni, grafico, confronto con mutuo, ipotesi
  forms/              ← LeadForm, Field
  motion/             ← use-motion-preference, use-overlay (Indietro chiude le viste a tutto schermo)
  ui/                 ← accordion, button, dialog
lib/
  site.ts             ← nome, navigazione, contatti, siteUrl
  fonts.ts            ← Marcellus e Commissioner
  villas.ts           ← le 9 residenze
  residences.ts       ← i tipi D ed E
  gallery.ts          ← ambienti e materiali della sezione Interni
  slope-lines.ts      ← le nove linee del pendio e il posto di ogni nome
  places.ts           ← luoghi e distanze (sezione Seccheto e /tour)
  simulator.ts        ← ipotesi e calcoli del simulatore
  pendio.json         ← curve di livello reali (scripts/masterplan/curve_pendio.py)
  structured-data.ts  ← JSON-LD
  faqs.ts, validations.ts, email.ts, rate-limit.ts, utils.ts
types/
  villa.ts, lead.ts, site.ts
public/
  images/             ← asset statici ottimizzati
  videos/             ← video web-ready
assets/               ← (gitignored) file originali del cliente
```

---

## Ordine Sezioni Pagina

```
HeroSection              ← visita: complesso, facciata, interni, piante
PlansSection             ← esploratore delle piante
ProjectSection           ← foto della loggia con il titolo nel cielo, poi il progetto sulle curve di livello
InteriorsSection         ← ambienti in fila con viste a 360°, materiali
VillasOverviewSection    ← card D/E che girano sulla pianta
AvailabilitySection      ← i nove nomi sulle linee del pendio, aprono il modulo già compilato
LocationSection          ← Seccheto a tutto schermo e scala delle distanze
InvestmentSection        ← «Calcola il tuo investimento»: settimane, affitti, mutuo, ipotesi dichiarate
FaqSection               ← domande
ContactLeadSection       ← modulo e WhatsApp
```

---

## Sistema di Stile

### Palette colori: granito e mare

Token Tailwind in `app/globals.css` (`bg-mare`, `text-luce`…): usare i token, non valori hex.

| Token | Valore | Utilizzo |
|---|---|---|
| `granito` | `#e7e9e6` | Bg chiaro, testo su scuro |
| `granito-2` | `#d8dcd9` | Bg chiaro alternato, riempimenti |
| `pietra` | `#4d5e62` | Testo secondario su chiaro |
| `mare` | `#0f2e38` | Testo su chiaro, bg scuro |
| `mare-2` | `#1b4551` | Riempimenti su scuro |
| `fondale` | `#081f27` | Footer, veli sulle immagini |
| `luce` | `#f0b35c` | Unico accento: azioni principali e stato attivo su scuro |
| `luce-2` | `#f7c983` | Hover di `luce` |

`luce` non va usato per il testo su fondo chiaro: il contrasto non basta.

### Font

| Variabile CSS | Font | Classe | Utilizzo |
|---|---|---|---|
| `--font-heading` | Marcellus (solo 400) | `.font-heading`, `.titolo-scena`, `.titolo`, `.titolo-2` | Titoli e nomi |
| `--font-sans` | Commissioner | default, `.testo` | Testo, interfaccia, numeri |

Mai grassetto o corsivo su Marcellus. I numeri da leggere (prezzi, distanze) vanno in Commissioner.

### Regole di stile

- Classi pronte: `.titolo`, `.titolo-2`, `.testo`, `.btn` con `.btn-luce`, `.btn-linea` o `.btn-foto` (sulle foto), `.link`, `.cursore`, `.nome-carta`.
- `.titolo-scena` solo sopra una fotografia a tutta larghezza.
- `luce` pieno solo per dossier, invio del modulo e passo principale della visita.
- Variante `basso:` per gli schermi larghi ma bassi (portatili 1366×768).
- Niente occhielli maiuscoli sopra i titoli, capitoli numerati, parole in corsivo o colorate nei titoli, frecce nei pulsanti, dati uniti da puntini. Si scrive in minuscolo normale.
- Un solo effetto non richiesto dall’utente: le curve di livello che si disegnano. Il resto si muove solo in risposta a un’azione.
- Raggi: 8 px i controlli, 12 px immagini e pannelli.

### Container e Spaziatura

- **Container:** `.container-premium`, massimo 1280 px
- **Padding sezioni standard:** `py-20 lg:py-32`
- **Gap griglie:** `gap-10 lg:gap-16`

### Ritmo Visivo Sezioni

Scene fotografiche a tutta larghezza si alternano a blocchi calmi da leggere:

```
Hero, Piante     → immagini su fondale
Progetto         → foto della loggia, poi granito
Interni          → granito
Ville            → mare
Nove ville       → foto aerea che sfuma in mare
Seccheto         → foto a tutto schermo, poi mare
Investimento     → granito
Domande          → granito
Contatti         → facciata al tramonto che sfuma in fondale
Footer           → fondale
```

Due fondi uguali di seguito vanno bene se si leggono come un solo blocco: lo stacco lo fa una foto, non un cambio di grigio.

---

## Mappa Componente → Asset

| Componente | File asset | Config data |
|---|---|---|
| `HeroSection` | `public/seccheto/visita/`, `public/seccheto/studio/` | `lib/seccheto.ts` |
| `PlansSection` | `public/seccheto/piante/` | `lib/seccheto-plans.ts` |
| `ProjectSection` | `public/seccheto/visita/loggia.jpg`, `loggia-verticale.jpg` | `lib/pendio.json` |
| `AvailabilitySection` | foto aerea in `public/seccheto/visita/` | `lib/villas.ts`, `lib/slope-lines.ts` |
| `ResidenceCard` | facciate e piante di D ed E | `lib/residences.ts` |
| `InteriorsSection` | `public/seccheto/visita/` | `lib/gallery.ts` |
| `LocationSection`, `/tour` | `public/seccheto/visita/affaccio-e.jpg`, `public/images/tour/` | `lib/places.ts` |
| Anteprima dei link | `app/opengraph-image.jpg` | `node scripts/og-image.mjs` |

Per aggiornare le immagini hardcodate nei componenti usare `ASSET_GUIDE.md`.

---

## Data Rules

I contenuti in v1 sono in TypeScript, non in un CMS:

- `lib/site.ts`: nome, navigazione, contatti
- `lib/villas.ts`: le 9 residenze; lo stato si mostra solo se c’è `confirmedStatus`
- `lib/places.ts`: luoghi, distanze in linea d’aria, crediti delle foto
- `lib/simulator.ts`: ipotesi del calcolo, dichiarate in pagina. Mai una percentuale di rendimento. Aliquote da ricontrollare ogni gennaio
- `lib/faqs.ts`: domande frequenti (anche nel JSON-LD)

Non hardcodare contenuto ripetuto nei componenti quando appartiene a questi file.

---

## Form Rules

Il form usa React Hook Form + Zod. Validazione sia client-side che in `/app/api/lead/route.ts`.

Campi: `firstName`, `lastName`, `email`, `phone`, `budget`, `interest`, `message`, `privacyAccepted`, `website` (honeypot).

Se il honeypot è compilato: restituire success silenzioso. Se le env var Resend mancano: mock mode con log server-side. Non salvare lead in database in v1.

---

## Component Rules

- Server components by default — aggiungere `"use client"` solo per: animazioni Framer Motion, stato form, mobile menu, lightbox, browser API.
- Non rendere l'intera homepage un client component.
- Componenti piccoli, tipati, leggibili.
- Le animazioni rispettano `useMotionPreference` e `prefers-reduced-motion`.

---

## Video Assets

Due video reali in `public/videos/`:

- `elba-hero.mp4`: video del progetto. Non più in pagina; ne vengono i fotogrammi in `public/images/progetto/`.
- `elba-drone.mp4`: animazione assonometrica del primo piano. Non più in pagina.

Entrambi usano `preload="metadata"`. Non cambiarlo in `preload="auto"`.

I file originali sono in `assets/` (gitignored). Non commitare file da `assets/` direttamente.

Se arrivano versioni HD, ottimizzare prima con FFmpeg (vedi `ASSET_GUIDE.md`) poi sostituire i file in `public/videos/`.

---

## Accessibility And Performance

- HTML semantico, `alt` text significativo su tutte le immagini.
- Focus states visibili, interazioni keyboard-friendly.
- Con «riduci movimento» la visita usa le immagini fisse, la card dissolve e le curve di livello sono già disegnate. Con il risparmio dati attivo il filmato non si scarica.
- `next/image` per tutte le immagini (non `<img>` raw salvo eccezioni giustificate).
- No layout shift: aspect ratio espliciti su contenitori immagini/video.
- Non aggiungere scroll effect pesanti (parallasse fine su immagini è OK).

---

## SEO

- Metadata via Next.js Metadata API in `app/layout.tsx`.
- Un solo `<h1>` nella pagina (in HeroSection).
- Heading hierarchy: H1 → H2 per sezioni → H3 per feature/card.
- `sitemap.xml` e `robots.txt` già generati via `app/sitemap.ts` e `app/robots.ts`.
- Anteprima dei link: `app/opengraph-image.jpg`, da rigenerare con `node scripts/og-image.mjs`. Tenerla sotto i 300 KB, altrimenti WhatsApp può non mostrarla.
- Ogni pagina dichiara il proprio `canonical`; il layout non ne imposta uno.

---

## Deployment

- Deploy su Vercel — ogni push a `main` triggera un deployment automatico.
- Build command: `npm run build` (Next.js static export + API route).
- Env vars richieste (opzionali per mock mode): `RESEND_API_KEY`, `LEAD_RECEIVER_EMAIL`, `NEXT_PUBLIC_SITE_URL`.
- Documentate in `.env.example`.

---

## Task Workflow

1. Leggere prima i file rilevanti.
2. Fare il cambiamento più piccolo e completo.
3. Mantenere lo stile coerente con il sistema di stile sopra.
4. Preservare l'architettura dei contenuti statici.
5. Eseguire `npm run build` prima di committare.
6. Commit descrittivi: cosa cambia e perché.
7. Push su `main` → deploy automatico Vercel.
8. **Aggiornare sempre il Design System Claude** (vedi sezione sotto) dopo ogni modifica visiva a componenti o sezioni.
9. **Registrare ogni modifica** in [docs/cinematic/REGISTRO.md](docs/cinematic/REGISTRO.md): cosa c'era prima, cosa cambia, perché, esito e dove si trova (branch, commit, cartella sotto `assets/`). Il progetto dell'esperienza finale è in [HIGGSFIELD_PIANO.md](docs/cinematic/HIGGSFIELD_PIANO.md), la resa Blender in [REALISMO_BLENDER.md](docs/cinematic/REALISMO_BLENDER.md).

---

## Claude Design System Sync

Il Design System è pubblicato su `claude.ai/design` — progetto ID `0b01fb47-f630-4614-ac38-7756fe5ff4ef`.

**Regola obbligatoria:** ogni volta che un componente o una sezione viene modificata visivamente, aggiornare il file HTML corrispondente in `ds-previews/` e caricare su Claude Design.

### File ds-previews/ e gruppo di appartenenza

| File | Gruppo | Aggiornare quando... |
|---|---|---|
| `foundation-colors.html` | Foundation | Cambiano i token colore in `globals.css` |
| `foundation-typography.html` | Foundation | Cambiano i font o le classi di testo |
| `section-visual-rhythm.html` | Foundation | Cambia l’ordine o il fondo delle sezioni |
| `ui-buttons-badges.html` | UI Components | Cambiano pulsanti, cursori, scelte |
| `component-villa-card.html` | Cards | Cambia `ResidenceCard.tsx` |
| `component-header.html` | Navigation | Cambia `Header.tsx` |
| `component-whatsapp.html` | Navigation | Cambia `WhatsAppButton.tsx` |
| `section-hero.html` | Sections | Cambia la visita |
| `section-plans.html` | Sections | Cambia l’esploratore delle piante |
| `section-availability.html` | Sections | Cambia `AvailabilitySection.tsx` o `VillaLines.tsx` |
| `section-investment.html` | Sections | Cambia il simulatore |

### Procedura di sync

```
# 1. Aggiornare il file HTML in ds-previews/
# 2. Caricare su Claude Design (DesignSync tool):
#    - finalize_plan con il file modificato
#    - write_files con localPath relativo a ds-previews/
# 3. Committare ds-previews/ insieme al componente modificato
```

---

## Do Not Do

- No database, auth, admin panel, CMS.
- No librerie non necessarie.
- No promesse di rendimento finanziario false.
- No secret esposti al client.
- No componenti enormi (>200 righe).
- No refactor non richiesti.
- No `preload="auto"` sui video.
- Non committare file da `assets/` (gitignored per design).
