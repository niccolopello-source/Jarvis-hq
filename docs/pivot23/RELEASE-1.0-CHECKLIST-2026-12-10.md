# PIVOT 23 — Checklist release 1.0 (bozza, 10 dicembre 2026)

Owner del documento: Grok Bot (Jarvis). Documento **solo in bozza**: merge, «Ready for review» e deploy restano decisioni di Pello.
Obiettivo: **1.0 entro il 31 dicembre 2026**. Pello sta iscrivendo il gioco ai premi (scadenza BIG Festival **15 gennaio 2027**), quindi il candidato 1.0 va congelato con margine per trailer, press kit e candidatura.

Regola di lettura: ogni riga vale sullo **SHA esatto** indicato. PASS senza SHA, comando ed evidenza non vale. Pending / in corso non è PASS.
Base di questa rilevazione: `main` = `ffb6517` (#167), che è anche la produzione (deploy «Production – pivot23» 8151169912, success, 29 nov 2026 21:46 ora di Roma).
Motore in produzione: `ENGINE_VERSION = "2.24.0-beta"`, `SAVE_VERSION = 11`.

## 0. Lavoro precedente

Il giro precedente di preparazione 1.0 si era interrotto prima di produrre qualcosa. Verificato il 10 dic 2026:
- il branch locale `grokbot/release-1-0` esisteva già nel worktree `/workspace/pivot23-release-1-0-repo`, ma puntava a `ffb6517` (= `origin/main`), senza commit propri e senza modifiche non salvate;
- non esisteva su origin e non c'era nessuna PR `grokbot/release-1-0`;
- `/workspace/pivot23-release-1-0/` era vuoto.

Questo documento è quindi il primo output del lavoro.

## 1. Inventario delle PR aperte (rilevato il 10 dic 2026, ~12:30 ora di Roma)

| PR | Branch | Head | Base | Contenuto | CI sullo head | Note per la 1.0 |
|---|---|---|---|---|---|---|
| #172 | `grokbot/engine-226-career-state` | `1ec6b73` | main | ENGINE 2.26: Career State, ricalibrazione 8–12% per difficoltà, fix Sixth Man / Leggenda MVP | verde (push e pull_request) | **Da attivare insieme a #174.** Decisione di Pello del 7 dic: la 2.26 non si attiva ora; #172 e #174 restano in bozza e si attivano insieme, solo dopo un ok esplicito successivo |
| #174 | `grokbot/engine-226-expansion` | `987d69a` | #172 | Espansione 2.26 fase 2: leva durabilità (on), correzioni narrative 2.26; leve 2 e 3 non tenute; test P0-LIFE a soglia 2,0% su 5.000 Pro | pull_request verde; push rosso (e2e `name-length.spec.ts:27`, con un altro test flaky) | **Leva G League in arrivo**: al 10 dic non è ancora sullo head `987d69a`. Da riverificare quando viene pushata. Si attiva insieme a #172 |
| #173 | `grokbot/text-ui-review-dec6` | `e1f9ed3` | main | Revisione testi e UI del 6 dic, solo display | pull_request verde; push rosso (e2e `save-safety.spec.ts:78`, flake noto) | Base della pila testi |
| #176 | `grokbot/narrative-coherence-dec7` | `69cdcc3` | main (impilata su #173) | Nomi ufficiali dei premi NBA, nazioni a 320 px, registro di coerenza | verde | I nomi dei premi sulle schermate Legacy restano alla #171 (`legacyAwardLabel`), come dice il commit `69cdcc3` |
| #170 | `grokbot/career-share-outside-card` | `3ccdfb8` | main | Condivisione della carriera fuori dalla Career Card | verde | Primo anello della pila fine carriera |
| #171 | `grokbot/end-career-holo-ceremony` | `6049d4d` | main (contiene #170) | Figurina olografica, cerimonia, cornici solo estetiche; titolo IT «Il {n} sale tra le travi.» | push verde; pull_request rosso (e2e `save-safety.spec.ts:78`, flake noto) | Indietro di 10 commit rispetto a main (#167 desktop 1280): merge con main senza conflitti, e il risultato conserva i social «Presto» di #167 |
| #175 | `grokbot/end-career-closing` | `f152c6f` (era `965553f`) | #171 | Coda di chiusura sotto la figurina (scelta A) | pull_request verde; push rosso (e2e `i18n-es-zh.spec.ts:115`) | **Aggiornata oggi alle 12:24 ora di Roma**: merge di `6049d4d` (#171), quindi ora contiene la punta di #171 |
| #168 | `grokbot/feedback-section` | `c350410` | main | Sezione Feedback dopo la prima carriera; API e media pubblica preparate, invio spento (`FLAGS.feedbackSubmit: false`) | pull_request verde; push rosso (e2e `save-safety.spec.ts:78`); il mirror «docs-only PRs» è rosso solo perché rispecchia il rosso del push | **Serve Neon** (progetto, `DATABASE_URL`, `FEEDBACK_READ_TOKEN`) **e la verifica privacy** della bozza `docs/pivot23/feedback/PRIVACY-FEEDBACK-DRAFT.md`. Fuori dalla 1.0 salvo decisione di Pello |
| #163 | `grokbot/career-four-doors-sheets` | `410fb1a` | main | Carriera a quattro porte (Storia casa; Anno / Lega / Vita come fogli) | verde | **Non superata**: nessuna PR aperta o unita sostituisce `SwipePager` con `CareerDoors`. Merge con main pulito. Conflitti con #168 (i18n IT/ES/ZH, `styles.css`). Da decidere se entra nella 1.0 |
| #151 | `grokbot/copy-it-en-pass` | `9614e60` | `grokbot/legacy-ordinal-fix` (#149, unita) | Passata testi IT/EN T2–T19, contatore nome, premi localizzati | verde, ma su base vecchia (97 commit indietro) | **Superata**: il contenuto utile è già in main (#149, #165 e passate successive), compreso il contatore `n/32`. Le poche righe rimaste sono formulazioni vecchie, poi riscritte in main e in #176 (es. `guide1Body`, `guide4Body`); la ES `raceMvpCap` di #151 toglierebbe il riferimento alle 65 partite. Conflitti con main in 8 file. Proposta: chiuderla senza unirla, solo con l'ok di Pello |
| #102 | `lucille/legal-owner-details` | `a1ab2dc` | main | Documenti legali in bozza con dati del titolare | — | **Contiene dati personali: non va mai unita.** Non entra nella 1.0 |

Branch di Lucille senza PR al 10 dic: `lucille/motion-interactive-dec10` e `lucille/visual-polish-dec10` (su origin entrambi a `ffb6517` (= `origin/main`); nel worktree locale di Lucille ci sono modifiche non committate). Se portano Rive o wasm, la CSP di produzione (`script-src 'self'`, nessun token wasm) andrebbe cambiata: è una domanda per Pello, non una modifica da fare qui.

### Conflitti tra le pile candidate

Merge a tre vie (`git merge-tree`) tra le punte delle pile:
- #174 × #176: nessun conflitto
- #175 × #176: nessun conflitto
- #174 × #175: conflitto solo in `apps/pivot23/package.json` (elenco dei file di test: unione dei due elenchi)
- #168 × #174, #168 × #175: stesso conflitto in `package.json`

## 2. Candidato 1.0 proposto (ordine di integrazione)

Ordine proposto, da confermare da Pello. Nessun merge viene fatto da questo branch.

1. **Testi**: #173 → #176. Solo display, nessun file motore (`engine.ts`, `config.ts`, `save.ts`, `tuning.ts` non toccati).
2. **Fine carriera**: #170 → #171 → #175 (punta `f152c6f`). Solo display ed export.
3. **Motore 2.26**: #172 + #174 **insieme**, dopo che la leva G League è su #174 e dopo l'ok esplicito di Pello. Attiva `ENGINE_VERSION = "2.26.0-beta"` per le nuove carriere; le carriere 2.24/2.25 restano identiche byte per byte secondo i test della PR. `SAVE_VERSION` resta 11.
4. **Da decidere**: #163 (quattro porte), lavoro di Lucille (motion / visual polish), #168 (Feedback: solo con Neon e privacy verificata).
5. **Fuori**: #151 (superata), #102 (dati personali, mai).

Motivo dell'ordine: prima ciò che non cambia il motore, poi l'attivazione 2.26, così ogni regressione si attribuisce a una sola pila. Il candidato finale è **uno SHA unico** su cui si rieseguono tutti i gate della sezione 3.

## 3. Gate sul baseline `main` `ffb6517` (eseguiti in locale il 10 dic 2026)

Comandi in `apps/pivot23`, stessi script della CI. Log in `/workspace/pivot23-release-1-0/` sul box.

| Gate | Comando | Esito |
|---|---|---|
| Install | `pnpm install --frozen-lockfile` | PASS |
| Lint | `pnpm run lint` | PASS (exit 0) |
| Typecheck | `pnpm run typecheck` | PASS (exit 0) |
| Unit | `pnpm run test` | PASS: 510/510 + 9/9 (point4), 0 fail |
| Build | `pnpm run build` | PASS (exit 0) |
| Header | `pnpm run check:headers` | PASS: 6 header di sicurezza ok |
| Statistici | `pnpm run test:stats` | PASS: 49/49 |
| E2E preview | `CI=true E2E_PORT=4317 pnpm run test:e2e:preview` | PASS: 218 passed, 5 skipped, 1 flaky (`name-length.spec.ts:27`, passato al retry) |
| Smoke browser G5 | `G5_SHOTS=<dir> E2E_PREVIEW=1 E2E_PORT=4318 npx playwright test e2e/g5-smoke.spec.ts --repeat-each=3` | PASS: 3/3 |
| CI GitHub su main | run 48353486681 (schedule, 9 dic) | success, entrambi i job |

Skip e2e (5): 2 ads con flag ON (`ads-desktop.spec.ts`, richiedono `VITE_ADS_ENABLED=true`), 1 `engine-224-career.spec.ts` (solo dev), 2 `perf-probe.spec.ts` (solo `PERF=1`). La checklist demo parlava di 2 skip attesi: oggi gli skip condizionali sono 5, tutti spiegati.

**Flake e2e da seguire**: `save-safety.spec.ts:78` («archive unwritable…»), `name-length.spec.ts:27`, `i18n-es-zh.spec.ts:115`. Compaiono su un solo evento (push *oppure* pull_request) dello stesso SHA, mentre l'altro evento è verde. Per la 1.0: ogni rosso va rilanciato una volta e il risultato registrato; un rosso ripetuto sullo stesso test è un FAIL.

### Provenienza produzione (sola lettura, 10 dic 2026 ~12:51 ora di Roma)

| Verifica | Esito |
|---|---|
| Deploy produzione «Production – pivot23» | `ffb6517`, success |
| `index.html` www.pivot23.com = build locale di `ffb6517` | PASS (sha256 `9e5c734ce6f966af…` uguale) |
| 5 asset iniziali (`index` css, `index`, `rolldown-runtime`, `react-vendor`, `narrative`) | PASS: sha256 identici locale / produzione |
| pivot23.vercel.app | 308 → https://www.pivot23.com/ |
| `prod-smoke.mjs` su www e su pivot23.vercel.app | PASS: 200, «Inizia» visibile, setup raggiunto, 0 errori console, 0 richieste fallite |
| Header produzione | CSP enforcing `script-src 'self'` (nessun wasm), HSTS, X-Frame-Options DENY, Referrer-Policy |
| Bundle iniziale gzip (index + modulepreload + CSS) | ≈ 300 kB (307.098 byte), sotto il budget di 350 kB |
| Ads | OFF (`ADS_ENABLED` di default false) |

## 4. Checklist 1.0

Stati: PASS / FAIL / BLOCKED / NOT VERIFIED / DA DECIDERE.

### 4.1 Contenuto
- [ ] **Motore 2.26** (#172 + #174, con leva G League): DA DECIDERE da Pello; attivazione insieme.
- [ ] **Testi e coerenza** (#173 → #176): in bozza, CI verde sul pull_request.
- [ ] **Fine carriera** (#170 → #171 → #175): in bozza, #175 riallineata a #171 oggi.
- [ ] **Quattro porte** (#163): DA DECIDERE; non superata.
- [ ] **Motion / visual polish** (Lucille): nessun PR ancora; eventuale CSP wasm = domanda a Pello.
- [ ] **Feedback** (#168): BLOCKED per la 1.0 finché mancano Neon e verifica privacy; invio spento.

### 4.2 Gate tecnici sullo SHA candidato finale
- [ ] lint, typecheck, unit, build, check:headers, stats, e2e preview: tutti exit 0 sullo SHA candidato.
- [ ] CI GitHub «PIVOT 23 beta»: entrambi i job `success` sullo SHA candidato.
- [ ] Smoke G5 ×3 senza errori console.
- [ ] Salvataggi: carriere 2.24/2.25 invariate dopo l'eventuale attivazione 2.26 (`version-gate`, golden, resume). `SAVE_VERSION` 11.
- [ ] Bundle iniziale ≤ 350 kB gzip.
- [ ] Provenienza produzione dopo il deploy approvato: deploy sullo SHA candidato, asset identici alla build locale.

### 4.3 Prodotto, legale, premi
- [ ] **Privacy**: le informative in `docs/pivot23/legal/` sono BOZZA, non pubblicate e non collegate nell'app. Per la 1.0 senza Feedback non si raccolgono dati nuovi (solo Vercel Web Analytics, senza cookie). Con #168 serve la verifica legale della bozza Feedback. #102 non si usa.
- [ ] **Marchi NBA** (P1-IP, nomi franchigia nel bundle): rischio di prodotto aperto, decisione di Pello anche in ottica premi.
- [ ] **Dispositivi reali**: BLOCKED senza una prova fisica sullo SHA candidato (`DEVICE-MANUAL-QA.md`).
- [ ] **ES / ZH**: testi non rivisti da madrelingua (vale anche per la coda di chiusura di #175).
- [ ] **Trailer / press kit / candidatura BIG Festival** (Lucille): serve una carriera a seed fisso da filmare (draft, ascesa, scelte, ritiro della maglia) sulla build candidata. Da fornire dopo il congelamento del candidato.

## 5. Calendario proposto fino al 31 dicembre

| Quando | Cosa | Chi |
|---|---|---|
| 10–14 dic | Leva G League su #174; review incrociate delle pile testi e fine carriera | Jarvis (motore), Lucille (review) |
| 15–18 dic | Decisione di Pello su 2.26, #163, motion, Feedback | Pello |
| 19–23 dic | Integrazione in ordine (sezione 2) su un branch candidato, gate completi | Jarvis |
| 24–28 dic | Prova su dispositivi reali, seed fisso per il trailer | Pello / Lucille |
| entro 31 dic | 1.0: merge e deploy solo con il sì di Pello | Pello |
| 15 gen 2027 | Scadenza BIG Festival | Pello / Lucille |

## 6. Decisioni aperte per Pello
1. Attivare la 2.26 (#172 + #174 insieme) nella 1.0, e quando la leva G League è pronta.
2. Includere #163 (quattro porte) nella 1.0?
3. Includere il lavoro motion / visual di Lucille; se usa wasm, autorizzare o no il cambio CSP.
4. Feedback (#168): fuori dalla 1.0 finché mancano Neon e privacy?
5. Chiudere #151 come superata (senza unirla).
6. Rischio marchi NBA per i premi.

Nessun merge, nessuna PR portata a «Ready», nessun deploy fatto da questo lavoro.
