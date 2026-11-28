# Native Tina editorial builder
Objective: native blocks, centralized site settings and controlled theme. Branch: EmmanueleD/tina-editorial-builder.
Delivery: ask-on-risk; estimated 1800 authored lines plus generated SDK. Runner: npm test, TypeScript, static export, local Tina/browser.

## Specs
S1. "quattro raccolte: Pagine, Articoli, Impostazioni sito e Tema"; protected homepage singleton separately.
S2. "Titolo e indirizzo della pagina"; "Titolo per i motori di ricerca, descrizione, immagine di condivisione"; "Lista ordinabile di blocchi"; "Esclusione dall’indicizzazione, quando necessaria".
S3. "La homepage userebbe gli stessi blocchi, ma sarebbe un documento protetto dalla creazione di duplicati e dalla cancellazione. Gli indirizzi riservati, come /blog e /admin, non sarebbero utilizzabili per nuove pagine." "Creare una pagina non la aggiungerebbe automaticamente al menu".
S4. Presentazione (title/text/image/up to 2 links, centered or split); Testo (rich text, normal or narrow); Testo e immagine (title/text/image/optional link, left/right); Griglia di schede (section title/cards image or icon/text/link, 2/3 desktop columns); Elenco di punti (title/introduction/items, simple/numbered); FAQ (title/questions/answers); Invito all’azione (title/short text/links, neutral/highlight); Contatti (title/introduction/visible contact fields, with/without map).
S5. "Per tutti: sfondo da una selezione del tema e spaziatura verticale compatta, normale o ampia"; "Niente colori arbitrari o margini diversi su ogni elemento". No recursive blocks.
S6. Site singleton: logo/studio name; contacts/address/hours/socials; main navigation/footer links; SEO defaults. "I contatti si inseriscono una volta sola. Il blocco Contatti li recupera da qui". Preserve actual values.
S7. Theme: brand/accent/background/card surface/text/secondary text; approved bundled/system fonts; base size/heading scale; spacing unit/section spacing; card/button radii/content width. "Valori numerici reali dove utili, ma con intervalli ragionevoli". Apply actual CSS, preserve brand, document coverage. No promised contrast checking or theme live preview.
S8. Articles remain separate title/date/tags/cover/excerpt/formatted body.
S9. "Contenuti formattati: rendering corretto di link, elenchi, grassetto e immagini, sia negli articoli sia nei blocchi."
S10. "Errori della homepage: eliminazione dei contatti segnaposto; contenuti essenziali mancanti o invalidi devono bloccare la build."
S11. "Anteprima Tina: collegamento e verifica sulle pagine a blocchi, senza sviluppare un editor custom. L’anteprima delle modifiche globali al tema resta da verificare."
S12. "Pubblicazione e documentazione: allineamento al flusso cPanel e test di pagine, blocchi e tema." Local checks only, no remote deployment.

## Tasks
T1 | S6,S8,S9,S10 | inline | active | loaders/rendering validation and tests | commit pending
T2 | S1-S8 | inline | pending | native schema, settings/theme, composition and routes | commit pending
T3 | S11,S12 | inline | pending | preview, docs and final checks | commit pending

## Log
L1. User: "Mi interessa che Danilo, il cliente possa avere su TinaCMS un modo non solo per modificare il contenuto delle pagine, ma anche per crearne di nuove, partendo da elementi strutturati e ben definiti. E anche magari intervenire sui token per poter cambiare proprio lo stile del sito."
L2. User: "No no, non entriamo in sviluppo custom, limitiamoci a quello che TinaCMS può fare"; "Perfetto, e possiamo integrare in questo intervento la risoluzione delle problematiche che avevi trovato"; "va bene"; "si puoi, si farebbe con un subagente su un worktree dedicato?".
L3. Explicit sole worker in dedicated Orca worktree, no further delegation. Baseline 2164efba74c02204ef53282c5d106051c6dbcaad. Initial status only untracked .atl/ preserved. CodeGraph initialized locally, not copied. skill_resolution: paths-injected. RDD globally on; parent owns review. Risk items 1 (additive persisted content), 3 (shared loaders), 5 (dependencies).
