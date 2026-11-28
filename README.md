# Danilo Fulminis - Perito Fotovoltaico Website

Sito web professionale per Danilo Fulminis, perito industriale specializzato in sistemi fotovoltaici.

## Stack Tecnologico

- **Next.js 15.4.8** - Framework React
- **TinaCMS 3.15.2** - Content Management System
- **TailwindCSS** - Styling
- **TypeScript** - Type safety

## Sviluppo Locale

Usare **Node.js 24**, come nel workflow di deploy. La CLI TinaCMS 4 richiede
Node.js 22 o 24.

```bash
npm ci
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000) per vedere il sito.
TinaCMS admin: [http://localhost:3000/admin](http://localhost:3000/admin)

### Test

```bash
npm test
npx tsc --noEmit --incremental false
```

I test usano il runner integrato di Node.js e contenuti temporanei esterni al
progetto. Verificano il blog senza `content/posts`, il caricamento degli articoli
esistenti e la propagazione degli errori diversi da una cartella mancante.
Senza articoli, il blog rimane vuoto e l'export non richiede una cartella segnaposto.
Per aggirare il limite di Next.js 15 sull'export di route dinamiche senza parametri,
viene usato lo slug tecnico `__empty_blog__`, che termina nel normale `notFound()`:
non crea un articolo e non compare nell'elenco del blog.

### Aggiornamenti TinaCMS e accesso al pannello

Il nuovo sistema di autenticazione TinaCloud richiede TinaCMS **3.12 o successivo**.
Aggiornare insieme `tinacms` e `@tinacms/cli`, quindi avviare `npm run dev` per
rigenerare i file Tina, incluso `tina/tina-lock.json`. Versionare il lockfile npm,
il lockfile Tina e l'SDK generato, incluso `tina/__generated__/types.js`.

La modifica locale non aggiorna il pannello online: serve una nuova build e un
deploy. Gli asset del pannello generati da `npm run dev` puntano a localhost:
non copiarli sul sito online. Il workflow rigenera il pannello per la produzione.
Dopo il deploy, accedere a `/admin/index.html` con un account autorizzato al
progetto TinaCloud.

## Deploy su Vercel

Il sito è configurato per il deploy automatico su Vercel dal repository GitHub.

### Variabili d'Ambiente Richieste

Per il funzionamento di TinaCMS in produzione:

```
NEXT_PUBLIC_TINA_CLIENT_ID=your_client_id
TINA_TOKEN=your_token
GITHUB_BRANCH=main
```

Configurare su Vercel Dashboard → Settings → Environment Variables

## TinaCMS Setup

1. Crea progetto su [app.tina.io](https://app.tina.io)
2. Collega repository: `EmmanueleD/perito-fotovoltaico-website`
3. Ottieni credenziali e configurale su Vercel
4. Redeploy

## Deploy statico su cPanel

Il deploy cPanel deve essere automatizzato da GitHub Actions: TinaCMS salva le
modifiche su GitHub, la pipeline genera un export statico fresco e carica solo
il contenuto di `out/` nella document root cPanel.

Flusso previsto:

```text
TinaCMS edit → commit su GitHub main → GitHub Actions → npm ci → export statico → upload cPanel
```

### Secrets GitHub richiesti

Configurare in GitHub → Settings → Secrets and variables → Actions:

```text
Variables non sensibili:

NEXT_PUBLIC_TINA_CLIENT_ID
TINA_BRANCH=main
NEXT_PUBLIC_SITE_URL=https://studiofulminis.it

CPANEL_PROTOCOL=sftp
CPANEL_HOST=hosting03.cesena.net
CPANEL_PORT=22
CPANEL_USER=studiofulminis
CPANEL_TARGET_DIR=/home/studiofulminis/public_html

Secrets sensibili:

TINA_TOKEN
CPANEL_SSH_PRIVATE_KEY
```

Non creare `GITHUB_BRANCH` nei Secrets/Variables di GitHub Actions: il prefisso
`GITHUB_` è riservato. Per TinaCMS in CI usare `TINA_BRANCH=main`; `GITHUB_BRANCH`
può restare solo in `.env.local` per compatibilità con setup locali già esistenti.

Se l'hosting non supporta SFTP/SSH, usare `CPANEL_PROTOCOL=ftp` o `ftps`,
`CPANEL_PORT=21` e configurare `CPANEL_PASSWORD` al posto della chiave SSH.
Se si usa un account FTP confinato direttamente nella document root del sito,
configurare `CPANEL_TARGET_DIR=/`.

### Guardrail importanti

- Non caricare manualmente la cartella locale `out/`: è ignorata da Git e può
  essere stale.
- Il workflow deve caricare solo i file generati dentro `out/`.
- `CPANEL_TARGET_DIR` deve puntare alla document root reale, attesa:
  `/home/studiofulminis/public_html`.
- Non caricare cartelle `__MACOSX`, file `.DS_Store` o sorgenti del progetto.
- Il deploy sovrascrive `.htaccess` con un file vuoto per rimuovere eventuali
  vecchie regole `ProxyPass`, non valide in `.htaccess` su cPanel condiviso.
- Per rollback: rilanciare il workflow da un commit precedente o ripristinare
  un backup cPanel.

## Struttura Progetto

- `/src/app` - Pages e layout Next.js
- `/src/components` - Componenti React
- `/content` - Contenuti TinaCMS
- `/tina` - Configurazione TinaCMS
- `/public` - Assets statici
# Schema sync trigger


## Native page composition

Use Tina’s standard forms, ordered block lists and media picker: no custom editor or widgets.

1. Run `npm ci`, then `npm run dev` and open `/admin/index.html` in local mode.
2. Edit **Homepage**, or create a document under **Pagine**. Use a single lowercase address (letters, numbers, hyphens), identical to the filename. Reserved routes (`blog`, `admin`, `privacy`, `cookie`, `api`, assets and framework routes) fail validation. Nested addresses are intentionally unsupported.
3. Add/reorder the eight block types. Links are limited to two (one for Text and image); items stay within their block. Choose theme backgrounds and compact/normal/wide spacing rather than arbitrary CSS. For block actions, select an ordinary web address or the studio phone/email target; contact targets resolve from site settings rather than copying the contact value into the block.
4. Add a page to **Impostazioni sito → Menu principale** separately; creation never changes navigation.
5. Set SEO title, description, share image and no-index per page; site defaults live in **Impostazioni sito**.

### Content and compatibility

The four editorial collections are Pagine, Articoli, Impostazioni sito and Tema. Homepage is a fifth, protected technical singleton using the same eight blocks: Tina hides create/delete and matches only `home.json`. Settings/theme similarly match their sole documents. These are CMS UI restrictions, not repository write permissions.

Homepage blocks copy the existing real hero/profile/service/contact content; the old JSON fields remain as a reversible archive, are not exposed in Tina and are not the active composition. Git retains the original format. Contact values now come only from `content/settings/site.json` in both block and shell; archived homepage contact fields are ignored. No placeholder contacts are rendered on read failure. Missing/corrupt homepage, invalid essential site contacts, malformed pages and invalid theme values fail the build instead of falling back. Unknown files in the pages collection fail validation rather than shadowing reserved routes.

Articles retain the separate Markdown collection and empty-blog behavior. `gray-matter` replaces partial frontmatter parsing; `react-markdown` renders Markdown without raw HTML; Tina rich-text uses its native renderer with guarded links/images. These direct dependencies avoid maintaining another partial parser. Tests use the explicit development dependency `esbuild` to execute real TSX output.

### Controlled theme coverage

Theme colors use Tina's built-in color picker, with hexadecimal output and the existing six-digit validation. Click a color swatch to choose a value visually or enter its hex code; no custom editor widget is used.

`content/settings/theme.json` controls six colors, bundled Siemens Sans/system/Georgia font choices, base size, heading scale, spacing unit/section spacing, card/button radii and content width. Numeric limits and six-digit hex values are checked both in native forms and at build time. Values map to actual CSS consumers; responsive layouts stay in code. Current defaults retain Siemens Sans, blue/green and the real studio assets.

Full token coverage: block homepage, generic pages, header and footer. Shared body typography/background also reaches blog/privacy/cookie. Legacy route interiors, MePA banner and cookie controls retain their existing component-specific colors and spacing; those are not a fully theme-controlled redesign. No automatic contrast checker is included: editors must choose accessible colors.

### Preview and publishing

Local Tina GraphQL supplies the real query/variables/data to `useTina`; the protected homepage and generic page route share the block preview. Ordinary static visitors render filesystem data, not a cloud request. Unsaved homepage and generic-page block title changes were verified in the native preview iframe and reset without saving. A disposable generic page was created and saved through the native Tina UI, served locally with its SEO title, verified in the static export, then removed with all original content hashes unchanged. Global theme/settings live updates are **not verified or promised**; save and refresh the local site to inspect them. Production cloud preview requires the configured TinaCloud project/branch and remains an account-owner verification step.

`npm test`, `npx tsc --noEmit --incremental false`, and `npm run build:static` check the local export. The latter skips loading local env files; without client ID/token it explicitly builds a local-only admin for verification. **Do not deploy that local-only admin artifact.** In cPanel CI the existing public client ID and read-only token environment values generate the cloud-connected admin instead; a partial configuration fails instead of silently selecting local mode. The existing cPanel workflow builds `out/`, writes its static `.htaccess`, and uploads that artifact. New pages and theme changes require that normal repository build/publish flow; no server-side Next runtime is needed. This intervention performs no remote deployment or account/credential inspection.

### Targeted correction checks

`node --test tests/editorial-corrections.test.mjs` exercises appointment actions, active policy contacts, guarded Markdown contact links, and meaningful homepage content. Homepage validation accepts any reordered/reduced composition with visible text, media, card content or centralized contacts, but rejects all-empty blocks; it does not require the original sections.

For the heading-font cascade regression, open the built homepage in a local Orca browser tab and run `ORCA_FONT_PROBE_PAGE=<browser-page-id> npm test`. That test reads real computed body/h1/h2/h3 fonts with different approved font tokens and restores the temporary browser styles. Without an explicit local page ID it is reported as skipped, not as browser proof.
