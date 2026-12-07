# PIVOT 23 — Ribilanciamento statistiche → OVR (gate 2.23.0, dormiente)

Richiesta di Pello (25 ott 2026): partenza fissa a 50, ogni scelta della carriera modifica le statistiche,
e l'OVR deve essere collegato direttamente alle statistiche. Correggere il pavimento 48 del percorso prudente.

Stato: **gate dormiente**. `ENGINE_VERSION` resta `2.22.0-beta` in questa PR: nessuna carriera nuova o
salvata cambia finché un PR separato non porta il motore a 2.23.0 (proposta sotto). Le regole nuove si
attivano solo per carriere con `engineVersion >= 2.23.0` (`STATS_OVR_SINCE`, condiviso con `ROOKIE_TAGS_SINCE`).

## 1. Diagnosi (main bab4e62, file:riga)

| # | Problema | Dove |
|---|---|---|
| D1 | La partenza non era 50 ma **60** | `peak.ts:10` `START_OVERALL = 60` |
| D2 | L'OVR è una curva d'età (spina) + traccia scelte `choiceOvr`; gli attributi **non** entrano nell'OVR | `peak.ts` `computeOverall` (curva), `engine.ts:188` `imprint` scrive solo `choiceOvr` |
| D3 | Molte scelte muovono solo `choiceOvr`/hidden/rischio, non gli attributi: ~62% delle opzioni muove le statistiche | misura sotto (2.22) |
| D4 | Correlazione annua Δskill ↔ ΔOVR bassa (0,42–0,52) | misura sotto (2.22) |
| D5 | Pavimento 48: twilight `clamp(peak×0,54, 48, 68)` + `SIM.overall.min 48` → il 17–50% delle carriere tocca 48 (prudente peggio del casuale) | `peak.ts:279`, `config.ts:16` |

## 2. Modello 2.23 (implementato)

- **Partenza 50**: `startOverallOf(s)` = 50 su 2.23, 60 prima (`peak.ts:18`). Alla creazione l'OVR letto dagli
  attributi vale esattamente 50 per ogni ruolo/nazionalità (`baseSkillOf`, `peak.ts:333`, nessun campo di salvataggio nuovo).
- **OVR dagli attributi**: `statsOverall = start + k × (skill pesata per ruolo − skill iniziale)` (`peak.ts:346`),
  più forma/infortuni; `computeOverallStats` (`peak.ts:358`) miscela con la curva storica tramite `lambda`.
- **Ogni scelta muove gli attributi**: `imprint` (`engine.ts:188`) riversa l'impulso sugli attributi con
  `spreadOnAttrs` (`engine.ts:203`, per peso di ruolo, senza RNG); `statsPulse` (`engine.ts:354`) dà un impulso
  anche alle scelte senza `attrs`.
- **Crescita/declino naturali come budget annuo di attributi** (`applyNaturalBudget`, `engine.ts:429`), con recupero
  limitato verso il picco realizzato (`catchUpMax`, `peakShift`).
- **Pavimento**: twilight 2.23 `clamp(peak×0,74, 52, 72)` (`peak.ts:291`).
- **Draft**: riferimento stock 62 su 2.23 (`engine.ts:798`), così la quota di primo giro non esplode con la partenza a 50.
- **Rookie CPU** seguono le regole della carriera (`league.ts`); carriere pre-2.23 identiche.
- **Log della sim**: su 2.23 le etichette delle scelte salvate hanno i segnaposto riempiti (`simLogLabel`, `engine.ts:306`)
  come già fa la UI; prima restava `__COACH__` grezzo (trovato dal test i18n su una carriera 2.23).
- Correzione `-0` → `0` in plusMinus (round-trip legacy-report), senza toccare `legacy-report.ts`.
- Parametri: `TUNING.statsOvr` (`tuning.ts:85`): start 50, **lambda 0,5**, k 0,55, pulseToAttrs 0,6,
  twilight 0,74/52/72, draftStockRef 62, catchUpMax 1,5, peakShift −2,5.

## 3. Opzioni misurate (1000 carriere × 4 difficoltà × casuale/prudente, set A=910000 e B=920000)

Metodo: `scripts/measure-stats-ovr.ts` con `ENGINE=2.23.0-beta` (la versione entra **prima** del draft).
r = carriere con ultima stagione a 29–32 ‹/1000›; fl = quota che tocca OVR 48; mv = quota opzioni di scelta che
muove gli attributi; c = correlazione annua Δskill↔ΔOVR. Picco: mediana@età.

**2.22 (riferimento)**: Pro casuale picco 71@27, r 304/321, fl 0,25/0,24, mv 0,62, c 0,46; prudente fl 0,17–0,50.

**Opzione A — ibrida (lambda 0,5) — RACCOMANDATA, default**

| set | casuale Esordio | Pro | All-Star | Leggenda | prudente fl max |
|---|---|---|---|---|---|
| A | 75@27 r12 | 73@27 r305 | 70@27 r324 | 69@27 r308 | 0,101 (Leggenda) |
| B | 75@27 r14 | 73@27 r326 | 70@27 r320 | 69@27 r347 | 0,093 |

mv 0,993–0,998; c 0,949–0,954. Obiettivi r: 7/8 celle nel 300–340, Leggenda set B 347 (IC 95% Wilson include 340: HYPOTHESIS rumore),
Esordio < 20 ✔. Bust Pro (300 carriere P0-LIFE) 34/300 = 11,3% (2.22: 14%), nessun "lab bust".

**Opzione B — pura (lambda 1)**

| set | Esordio | Pro | All-Star | Leggenda | prudente fl max |
|---|---|---|---|---|---|
| A | 75@27 r18 | 72@26 r327 | 69@26 r375 | 68@26 r385 | 0,018 |
| B | 75@27 r11 | 72@27 r352 | 69@26 r368 | 68@26 r362 | 0,013 |

mv ≥ 0,993; c ≈ 0,97 (collegamento più diretto), pavimento quasi azzerato, ma ritiri 29–32 **fuori** banda su
All-Star/Leggenda (362–385) e Pro set B (352): serve un'ulteriore taratura del declino. Per questo raccomando A ora,
B come passo successivo.

Nota: con k 0,35 (prima taratura) l'OVR massimo raggiungibile dagli attributi era ~76 → i potenziali ≥85 finivano
13 punti sotto (131 "lab bust" su 1000). k 0,55 risolve.

## 4. Compatibilità (evidenze)

- fp1200 (2.20/2.21/2.22 × 4 difficoltà × 100 seed, versione passata a `openCareerSim`):
  `4d949edf…5f73c2a` su main bab4e62 **=** branch → VERIFIED bit-identico. (Il vecchio hash e5b585ba… usava un metodo
  errato: il draft girava col motore corrente prima dell'override.)
- Golden/fixture invariati (ENGINE resta 2.22). SAVE_VERSION 11 invariato. RNG deterministico (test `stats-ovr.test.ts`).
- File di Dallak (save*, storage, legacy-report.ts, Career Card/archivio) non toccati.

## 5. Limiti noti

- Dopo il draft (eventi di draft con `attrs`) l'OVR mediano alla prima stagione è ~60: la partenza è 50 alla
  creazione, ma il pre-draft la alza. Se Pello vuole 50 anche al debutto, ridurre l'effetto degli `attrs` del draft su 2.23.
- Test statistici (ROY, DPOY, bust D-08) misurati su 2.22 (default); su 2.23 completi = NOT RUN, da fare nel PR del bump.

## 6. PR separato proposto (bump)

`config.ts`: `ENGINE_VERSION = "2.23.0-beta"`; aggiornare version-gate/ovr-balance-gate, golden `GOLDEN_2_22` +
nuovo `GOLDEN`, fp di experiment fissati a 2.22, bande 2.23 in injury-retire.stats. Attiva insieme anche ROOKIE_TAGS (2.23.0).

## 7. Decisione di Pello e rimisura dopo il merge di main 99762f6 (26 ott 2026)

**Decisione (Pello, 26 ott 2026): OVR al debutto ≈ 60.** Tuning invariato in questo PR (start 50, lambda 0,5).
Misura: con start 50 l'OVR della stagione 1 su 2.23 è **mediana 55** (p10 54, p90 55, 400 carriere, tutte le
difficoltà), non ~60 come scritto al §5. Prova esplorativa (non applicata) con `start: 60` → mediana 65.
Per arrivare a ≈60 serve quindi start ≈55 oppure un pre-draft più forte: da tarare e rimisurare prima del bump.
Su 2.22 il debutto è 59 (mediana).

Merge: commit merge normale di main (rookie events #134/#138/#139, stesso gate 2.23.0). Conflitto solo nello script
`test` di `package.json`: tenuti tutti i file di entrambe le parti. Rookie events e statsOvr non si sovrappongono:
il rookie slot cambia solo *quale* carta esce (stagioni 2–3), gli effetti passano da `applyChoiceFx` come ogni
altra carta, quindi niente doppia applicazione. ENGINE_VERSION resta 2.22.0-beta.

Compatibilità: `fp-evtags.mts` → `e5b585ba…d1ae` = main; `scripts/fp1200.mts` → `4d949edf…5f73c2a` = main. VERIFIED.

Rimisura 2.23 (con rookie events), `measure-stats-ovr.ts`, 1000 carriere/cella:

| set | Esordio | Pro | All-Star | Leggenda | prudente fl max | mv | c |
|---|---|---|---|---|---|---|---|
| A | 75@26 r10 | 73@27 r324 | 70@27 r331 | 68@27 r337 | 0,106 | ≥0,994 | 0,950–0,953 |
| B | 75@27 r10 | 73@27 r334 | 70@27 r346 | 69@27 r324 | 0,088 | ≥0,991 | 0,950–0,952 |

Leggenda set B ora 324 (nella banda); All-Star B 346 fuori banda 300–340 (IC 317–376).

Premi su 2.23 (stessi campioni e soglie di `awards-v2.stats` e D-23, versione impostata all'apertura):
- ROY: quota giocatore **0,028** (soglia ≥0,03) → **FAIL** (2.22: 0,055). Quote ruolo OK (min PG 0,12, max SG 0,34).
  Stagioni MVP 109 vs 45 su 2.22, max MVP 6 (limite 6).
- DPOY: striscia massima **11** (limite 5) → **FAIL** (2.22: 2).

Raccomandazione: **non** fare il bump 2.23 finché ROY, DPOY e OVR al debutto non sono sistemati.

### 7.1 Opzione A applicata (26 ott 2026): debutto ≈60 con start 50

Causa misurata: con k 0,55 servono molti più punti attributo per lo stesso OVR (a 27 anni skill 66 vs 46 su 2.22),
quindi box score, MVP, DPOY e ROY si gonfiano. Modifiche (solo gate 2.23, `TUNING.statsOvr`):
- `k` 0,55 → **1,4**: le carte del draft muovono abbastanza l'OVR da portare il debutto a ≈60 senza toccare lo start
  (niente `preDraftSkill`, scartato). Attributi a 27 anni tornano vicini a 2.22 (skill 49,6 vs 46).
- `pulseToAttrs` 0,6 → **0,3**: leva principale sulle stagioni MVP (0,6 → 67; 0,35 → 55; 0,3 → 50).
- `peakShift` -2,5 → **-8** (effetto piccolo; -2,5 peggiora MVP 79 e DPOY 6).
- Nuovo `cpuRookieLift` **1,5**: la classe rookie CPU su 2.23 è generata con le regole attributi 2.22 (stesso mix di
  ruoli e box) e poi alzata di 1,5 OVR oltre al lottery lift, per debuttare al livello del giocatore. Senza questo
  passaggio il ruolo SG supera la quota massima (0,47 > 0,45). 2.22 non entra mai nel ramo.

| metrica (2.23) | prima | ora | 2.22 | soglia |
|---|---|---|---|---|
| OVR debutto mediana (tutte le difficoltà) | 55 | 61 (Leggenda 60) | 59 | ≈60 |
| ROY giocatore | 0,028 | **0,060** | 0,055 | ≥0,03 |
| quote ruolo ROY | OK | OK (max SG ≤0,40) | OK | 0,06–0,45 |
| stagioni MVP / max per carriera | 109 / 6 | **50 / 4** | 45 / 4 | ≤6 |
| DPOY striscia max | 11 | **3** | 2 | ≤5 |

`measure-stats-ovr.ts`, 1000/cella, random: picco@età r(ritiri 29–32 /1000)

| set | Esordio | Pro | All-Star | Leggenda | floor48 | mv picked | c |
|---|---|---|---|---|---|---|---|
| A | 76@26 r16 | 74@26 r368 | 71@26 r362 | 70@26 r379 | 0 | ≥0,918 | 0,837–0,863 |
| B | 76@26 r14 | 74@26 r355 | 71@26 r374 | 70@26 r386 | 0 | ≥0,929 | 0,844–0,869 |

Ritiri All-Star B 29–32: **374, fuori banda 300–340** (prima 346). Anche Leggenda B esce dalla banda (324 → 386).
Provati twilightFloorK/Min, peakShift, lambda, pulseToAttrs: nessuno porta i ritiri in banda senza rompere i premi
(peakShift -2,5: B All-Star 382). Non fattibile in questo giro: serve una leva dedicata sulla fine carriera.

Fingerprint gate off invariati: `e5b585ba…d1ae`, `4d949edf…5f73c2a`. Unit 421/421, stats 24/24, lint, typecheck,
build, e2e 153 passed / 4 skipped.

Raccomandazione: **non** fare ancora il bump: premi e debutto a posto, ritiri 29–32 fuori banda.

### 7.2 Leva fine carriera (26 ott 2026): ritiri 29–32 in banda

Causa misurata (set B, All-Star, 300 carriere): quasi tutte le uscite a 29–32 sono per infortunio (`injuryDrag` ≥ barra),
soprattutto nell'estate dei 31 anni. Alzare solo le barre 29–32 non basta: oltre ×1,4 il dato resta fermo perché
l'uscita si sposta all'estate dei 33 (barra 2,5) e l'ultima stagione giocata resta 32.

Modifica (solo gate 2.23, `TUNING.statsOvr.retireBarScale`, funzione `retireBarScaleOf` in `tuning.ts`, usata da
`careerEndingSignal`): moltiplicatore sulla barra infortuni alle età **29–33** per difficoltà.
Valori: Esordio 1, Pro 1, **All-Star 1,12**, **Leggenda 1,25**. È una soglia deterministica: nessun numero casuale in
più, 2.22 non entra mai nel ramo (scala 1). Le tabelle `injuryRetireBars221` restano identiche.

Taratura (1000/cella, casuale, All-Star/Leggenda): ×1,05 → A 354/375, B 367/383; ×1,10 → A 326/354, B 340/370;
×1,15 → A 304/339, B 316/345; ×1,20 → A 302/332, B 307/341.

`measure-stats-ovr.ts`, 1000/cella, ritiri 29–32 /1000 (IC 95% Wilson):

| set | Esordio | Pro | All-Star prima → ora | Leggenda prima → ora | prudente (Pro/AS/Leg) |
|---|---|---|---|---|---|
| A | 16 | 368 | 362 → **316** (288–346) | 379 → **319** (291–349) | 64 / 85 / 115 |
| B | 14 | 355 | 374 → **331** (303–361) | 386 → **330** (302–360) | 71 / 79 / 114 |

Picco OVR invariato (A/B: 76, 74, 71, 70 a 26 anni), floor48 0. Premi e debutto invariati: debutto mediana 61
(Leggenda 60), ROY giocatore 0,060, quote ruolo OK (max SG 0,398), stagioni MVP 50 / max 4, DPOY striscia max 3.
Pro resta fuori banda (368/355), come prima: non toccato in questo giro.

Fingerprint gate off invariati: `e5b585ba…d1ae`, `4d949edf…5f73c2a`. Unit 421/421, stats 24/24, lint, typecheck,
build, e2e Chromium 153 passed / 4 skipped.

Raccomandazione: All-Star e Leggenda ora in banda su A e B, premi e debutto a posto. Il bump 2.23 si può fare
con l'ok di Pello; unico punto aperto: Pro 29–32 sopra banda (se va sistemato, stessa leva con Pro ≈1,15).

### 7.3 Pro in banda e prova di bump (26 ott 2026)

Pro: le `injuryDrag` Pro si ammucchiano appena sotto la barra dei 32 anni (2,25 × scala ≈ 2,5). Con una scala
uniforme il dato salta da ~350 (×1,08–1,11) a ~292 (×1,12); alzare 30 o 31 non cambia nulla. Leva scelta (solo 2.23):
Pro scala **1,08** a 29–33, più `retireBarSplit` Pro: a 32 anni metà delle carriere (scelta con `seedHash`, nessun
numero casuale) usa **1,12**. Taratura quota: 0,4 → A 328 / B 333; **0,5 → A 322 / B 327**; 0,6 → A 316 / B 316.

| set | Esordio | Pro | All-Star | Leggenda | prudente Pro/AS/Leg |
|---|---|---|---|---|---|
| A | 16 | **322** (294–352) | 316 | 319 | 24 / 85 / 115 |
| B | 14 | **327** (299–357) | 331 | 330 | 26 / 79 / 114 |

Debutto 61 (Leggenda 60), ROY 0,060, MVP 50 / max 4, DPOY 3 (script `s141-awards`, versione all'apertura).
Fingerprint invariati. Unit 421/421, stats 24/24, lint, typecheck, build: PASS (con ENGINE_VERSION 2.22).

**Prova di bump a 2.23.0-beta (non committata): FAIL.** Unit 414/421, stats 16/24. Oltre ai test che fissano la
versione corrente (golden, pin 2.21/2.22: andrebbero aggiornati, non è permesso in questo giro), falliscono tre
controlli reali sulla nuova versione: ROY giocatore **0,015** (soglia ≥0,03, `awards-v2.stats`), bust ufficiali
**93/1000** fuori banda 12–18% (P0-LIFE Pro), max MVP **8** su Esordio (limite 6). Bump **non** fatto.

### 7.4 Correzioni 2.23 e attivazione 2.23.0-beta (26 ott 2026)

Tutte le leve valgono solo per carriere 2.23 (`usesStatsOvr`); 2.20–2.22 restano identiche.

- **Bust (P0-LIFE Pro):** riferimento minuti `minutesRef` 62 (prima 60). Bust Pro **130/1000** (banda 12–18%),
  D-08 13,8%, lab-progression 0.
- **MVP Esordio:** costo di carriera `mvpCareerCost` 4 per ogni MVP oltre il secondo (`mvpCareerFree` 2), senza RNG.
  Max MVP per carriera **4–5** (limite 6). `peakShift` resta −8 (valori −12…−16 rompevano il controllo lab).
- **ROY:** il valore 0,015 era un artefatto del campione `awards-v2.stats` (carriere aperte alla versione corrente e
  rietichettate). Ora il campione storico apre a 2.22.0-beta; aggiunto un campione 2.23: ROY giocatore **0,055**.
- **Ritiri:** split per età scelti da `seedHash` (nessun RNG): Pro a 32 (scala 1,12, quota 25%), All-Star a 33
  (1,04, 50%), Leggenda base 1,12 e a 33 (1,18, 50%). Uscite 29–32 in banda su set di test, A e B.
- **App (G1):** dopo un turno di playoff vinto, la scelta e il turno successivo vengono salvati subito; la pausa
  di riepilogo è solo grafica (`PivotApp.tsx` `pickPlayoff`). Nessun effetto sui risultati del motore.
- **Test aggiornati:** golden e fingerprint 2.22 fissati a 2.22.0-beta e nuovi valori 2.23; test di versione su
  2.23.0-beta; loop 2.23 in `injury-retire.stats` e `awards-v2.stats` con le stesse bande; nuovo
  `legacy-saves.test.ts` (salvataggi 2.20/2.21/2.22 caricati e simulati con le proprie regole). Nessuna banda
  allargata, nessuna copertura rimossa. Fingerprint fp1200 invariato.

## 8. Curva OVR 2.24 e attivazione 2.24.0-beta (27 ott 2026)

Tutte le leve sono in `TUNING.ovrCurve` e valgono solo per carriere create su 2.24.0 o dopo (`usesOvrCurve`,
`OVR_CURVE_SINCE`). Le carriere 2.12–2.23 restano identiche byte per byte (fingerprint 160 carriere × 2.12–2.23
uguali a main; golden e fingerprint 2.23 fissati a 2.23.0-beta). I salvataggi in corso tengono la propria
`engineVersion`: nessuna migrazione (`legacy-saves.test.ts` copre 2.20–2.23).

**Leve:** calo post-picco per età con jitter (`declineJitter` 4,2), muro 2.23 spostato a 28 e più morbido
(`wallSlope` 0,7), tetto morbido sul potenziale, stagioni calde/fredde (`swing` 5,5, più ampio sopra 80 OVR),
uscite graduali 34–35 legate al calo dal picco più `exitAgeBonus` {35: 0,3} che conta solo dopo la stagione
dei 35 anni. Massimo 36 anni invariato.
Leggenda: scala della barra infortuni 29–33 a 1,3 solo per carriere 2.24 (`ovrCurve.retireBarScale`; 2.23 resta 1,12),
perché la curva 2.24 portava le uscite 29–32 a 355/1000. Seed del test (91000+13i): 1,12→355, 1,2→336, 1,24→332,
**1,3→324** (banda 300–340), 1,35→311. Sui set A (910000) e B (920000) con 1,3: 290 e 297 (con 1,12: 310 e 321).

**Obiettivi e valori misurati** (1000 carriere per difficoltà, 3 blocchi 334/333/333, seed `b*1e6+i*7+11`;
forte = pot 97, debole = pot 66):

| Gruppo | Calo esatto −1 (obiettivo ≤0,35) | Picco mediano | Fine 33/34/35/36 | Bust per blocco (unione) | ROY (unione) |
|---|---|---|---|---|---|
| Esordio | .282/.259/.314 | 76/75/75 | 381/309/179/123 | .045/.057/.057 (.053) | .090 |
| Pro | .286/.260/.288 | 74/73/73 | 286/226/107/84 | .135/.138/.102 (.125) | .056 |
| All-Star | .264/.265/.278 | 71/70/70 | 305/230/96/86 | .237/.165/.135 (.179) | .043 |
| Leggenda | .257/.253/.262 | 70/69/69 | 304/233/101/68 | .234/.180/.156 (.190) | .032 |
| Pro forte | .322/.277/.316 | 95 | 258/190/65/32 | 0 | .404 |
| Pro debole | .294/.281/.314 | 65 | 281/255/143/113 | .002 | .001 |

Prima (2.24 prototipo): −1 fino a .377 e un buco a 35 (11–17 uscite su 1000). Picco precoce (≤23) 0 ovunque.
Bust All-Star/Leggenda su 9 blocchi extra (4–12): .174–.207 (media .192) e .186–.237 (media .208): la varianza
dei blocchi 1–3 è rumore binomiale (σ≈0,021 a n=333), non corretta. D-08 sull'unione 13,7% (banda 10–15%),
Pro 12,5% (banda 12–18%).

**Test aggiornati per il bump:** golden e fingerprint 2.23 fissati a 2.23.0-beta, nuovi valori 2.24; test di
versione su 2.24.0-beta; invariante «nessuna risalita dopo il picco» invariata fino a 2.23, su 2.24 ammessa
una risalita ≤2 (mai sopra il picco di carriera); casi fissi «sano a 35 continua» fissati a 2.23 e nuovo test
2.24 che a 35 alcune carriere chiudono e altre ricevono l'offerta per i 36.

**Nota per i giocatori**
- IT: «Nuove carriere: l'overall cresce e cala in modo più naturale, con stagioni calde e fredde e ritiri tra 33 e 36 anni. Le carriere in corso non cambiano.»
- EN: "New careers: overall rises and falls more naturally, with hot and cold seasons and retirements between 33 and 36. Careers in progress don't change."

## 9. Attivazione 2.26.0-beta (Career State, #172, 1 dic 2026)

`ENGINE_VERSION` passa a `2.26.0-beta` e `TUNING.engine226` a `"on"`: solo le carriere nuove usano il Career State.
`SAVE_VERSION` resta 11; i salvataggi 2.24 tengono il loro `engineVersion` e riprendono byte per byte come su main
(`legacy-saves.test.ts`, hash registrati su main ffb6517 per 4 seed, una per difficoltà). Nessun salvataggio 2.25 esiste
in produzione (main lo rifiutava come motore futuro).

**Correzioni emerse dal bump (solo carriere 2.26):** con 2.26 di default il test delle invarianti (320 carriere) falliva:
- «peak below a season overall»: il tetto si muove con il Career State e tagliava `peakOverall` sotto una stagione già
  giocata (anche 2.25 ha lo stesso difetto; resta invariata perché non è mai stata attiva). Ora il taglio non scende sotto
  il massimo OVR già registrato.
- «overall moved 7 in a year»: la quota di stato cambiava da un anno all'altro fuori dal limite annuale. Ora l'OVR
  mostrato rispetta lo stesso limite annuale (`yoyCap`) rispetto alla stagione precedente.
- Il settle della stagione è idempotente (`cs.settled`): una seconda chiamata nella stessa stagione non cambia nulla.

Misura 15.3M (1000 carriere per difficoltà) su 65f4707 e con le correzioni: OVR medio invariato (entro ±0,16 da 2.24);
la quota di carriere con una stagione ≥ potenziale+3 resta 14,3/15,3/14,5/12,3% (prima 14,6/15,7/14,6/12,5%). Il
11,3/12,4/10,7/10,7% misurato prima su `peakOverall` era sottostimato dal taglio del picco.

**Test aggiornati per il bump:** golden 2.24 fissato a 2.24.0-beta (`GOLDEN_2_24`, uguale al vecchio `GOLDEN`), nuovi
valori 2.26; fingerprint di `experiment.test.ts` fissati a 2.24.0-beta; test di versione su 2.26.0-beta; versione
«futura» dei test di protezione portata a 2.27.0; il test di scambio di `replayability.test.ts` cerca il primo seed con
un'offerta di scambio invece di un seed fisso.

## 10. Ricalibrazione 2.26 (6 dic 2026, mandato Pello: banda 8–12% a potenziale+3)

**Causa dell'eccesso.** Nelle carriere 2.26 il tetto del talento è potenziale+1,4 più il termine esperienza 2.25 (fino a
2,6) più lo spostamento di potenziale e lo sforamento del Career State: i due canali si sommavano e il 15–18% delle carriere
casuali chiudeva con il picco salvato ≥ potenziale+3.

**Modifiche (solo carriere 2.26, `career-state.ts` / `peak.ts`):**
- `liftSoft` per difficoltà (3,0 / 3,0 / 2,6 / 3,0): il sollevamento totale del tetto sopra potenziale+1,4 passa da
  `K·tanh(lift/K)`. Assente = comportamento precedente bit per bit.
- All-Star: `overCap` 0,6 (come Leggenda), `pos` 1,15, `neg` 1,35, per alzare lo scarto di All-Star (prima sotto Leggenda).
- `cBias` ricentrato: 0,15 / 0,074 / 0 / −0,039.
- Regola post-apice: dopo l'età di apice la quota di stato non fa salire l'OVR di più di 2 sulla stagione prima.
  È una regola nuova, solo 2.26, più stretta della curva 2.24 (dove dopo i 28 anni il limite annuo è `yoyOld` = 3);
  il test delle invarianti aveva trovato un seed con +3 dopo l'apice.

**Misura** (`/workspace/e226-sims/v2/tune.sh`, `measure.mts`, `analyze2.py`): tarata su 7,3M, poi verificata su
16,3M–20,3M, 5.000 carriere casuali e 2.000 coppie buone/cattive per difficoltà (circa 75.000 stagioni casuali per
difficoltà). **16,3M–20,3M non è un holdout pulito:** i set 16–18M sono stati guardati durante il ritocco di `cBias`.
Esordio / Pro / All-Star / Leggenda:

| | E | P | A | L |
|---|---|---|---|---|
| ≥ potenziale+3 (picco salvato) | 9,0% | 10,8% | 10,3% | 10,6% |
| OVR medio − 2.24 | −0,01 | −0,04 | −0,05 | +0,05 |
| scarto buone−cattive (media) | 0,87 | 0,63 | 0,60 | 0,55 |
| scarto sul picco | 0,59 | 0,59 | 0,57 | 0,55 |

Sui singoli set da 1.000 carriere la quota va da 8,1% a 12,8% (2 casi su 20 a 12,8%) e lo scarto medio OVR fino a
+0,23 (Leggenda 20,3M): rumore di campione (errore standard ~1 punto). Invarianti su 10.000 carriere di default
(41M): 0 salti >6, 0 picchi sotto una stagione, 0 risalite >2 dopo l'apice, 0 età >36, `cs` ≤ 187 B.
Carriere 2.24: golden `GOLDEN_2_24` e resume dei salvataggi invariati.

**Holdout pulito (review v4 di Dallak, 21,3M–25,3M, semi mai visti in taratura; 5.000 carriere + 2.000 coppie per
difficoltà, IC 95%):**

| | E | P | A | L |
|---|---|---|---|---|
| ≥ potenziale+3 (Wilson 95%) | 8,7% (7,9–9,5) | 10,5% (9,7–11,4) | 10,3% (9,4–11,1) | 10,4% (9,5–11,2) |
| OVR medio − 2.24 (IC 95%) | −0,04 (−0,10; 0,01) | −0,08 (−0,14; −0,02) | −0,10 (−0,17; −0,04) | +0,06 (−0,01; 0,13) |
| scarto buone−cattive (media) | 0,87 | 0,56 | 0,62 | 0,58 |
| scarto sul picco | 0,58 | 0,51 | 0,61 | 0,62 |

Un solo set da 1.000 fuori fascia (Esordio 23,3M: 7,6%, compatibile con il rumore). Le stime puntuali dell'OVR medio sono
entro ±0,15; l'IC di All-Star tocca −0,17. Gli scarti di Pro, All-Star e Leggenda sono di fatto piatti (~0,56–0,62) e
il loro ordine cambia da un set all'altro: è rumore di campione, il margine non va allargato (Dallak, Q2).

## 11. Espansione 2.26 (fase 2, branch `grokbot/engine-226-expansion`, 6 dic 2026)

Tutto vale solo per carriere 2.26 (`usesEngine226`); le carriere 2.24/2.25 restano identiche byte per byte
(`GOLDEN_2_24`, pin 2.24, resume dei salvataggi). `SAVE_VERSION` resta 11: nessun campo nuovo nel salvataggio.

**Leva 1, durabilità (`TUNING.exp226.durability`, on).** Prima la durabilità quasi non contava: tiro iniziale
48+randInt(0,12) e peso 0,06 in `realizationOf` (review v4 di Dallak); le partite perse tra il terzo più fragile e il più
resistente differivano di 1–2 punti percentuali. Ora:
- tiro iniziale 42+randInt(0,24) (stessa singola estrazione, quindi gli altri tratti nascosti non cambiano);
- partite perse: `(riferimento per età − durabilità) × 0,35` in più (o in meno) a stagione, dove il riferimento è la
  durabilità tipica a quell'età (~62 a 21 anni, ~67 a 27, ~79 a 33): separa fragili e resistenti senza spostare la media;
- il peso in `realizationOf` resta 0,06: a 0,12 nessun effetto misurabile sull'OVR (fragili/resistenti entro 0,1) e +0,03
  sulla media;
- il moltiplicatore sul rischio di infortunio serio è stato tolto (commit 989ffea): leggeva la durabilità corrente, e lo
  slot ricalcolato a fine carriera non coincideva con quello giocato (`injuries.test` P1-INJ).

Holdout 38,3M (mai usato; 5.000 carriere + 1.000 coppie per difficoltà, 2.24 sugli stessi semi). E / P / A / L:

| | E | P | A | L |
|---|---|---|---|---|
| ≥ potenziale+3 | 9,6% | 10,7% | 10,1% | 10,3% |
| OVR medio − 2.24 | −0,03 | −0,05 | −0,03 | +0,04 |
| scarto buone−cattive | 0,86 | 0,60 | 0,55 | 0,57 |
| quota partite giocate, terzo fragile / resistente | 0,916 / 0,968 | 0,838 / 0,930 | 0,793 / 0,909 | 0,742 / 0,886 |

Disponibilità media rispetto alla 2.24: −0,6/−0,7 punti. Invarianti 0.

**Leva 2, scambio accettato: NON tenuta.** Proposta di Dallak (morale dello spostamento −8 → −4, `chemAdj × 0,3` portato
alla nuova squadra, `acceptTrade` invariato). Holdout 26,3M, 1.000 coppie accetta/rifiuta per difficoltà: −0,30/−0,20/−0,30/−0,21
→ −0,26/−0,20/−0,26/−0,17. Nella 2.24 lo stesso confronto vale +0,04/+0,05; nella 2.25 circa −0,03. La penalità viene quasi
tutta dalla fiducia del coach letta dal Career State (accettare la riporta a 48, rifiutare la alza di 5): con il peso della
fiducia a zero scende a −0,12/−0,10/−0,07/−0,06. Una tregua sulla fiducia (lettura ≥ 64 per 3 stagioni in una squadra nuova)
la porta a −0,13/−0,12/−0,05/−0,07 (holdout 28,3M), ma alza l'OVR medio di +0,24/+0,29/+0,34/+0,51 (fuori banda).
La sola proposta di Dallak sposta l'OVR medio di +0,06/+0,08/+0,11/+0,11 (Leggenda +0,154, fuori da ±0,15; holdout 38,3M).
Patch conservata fuori dal repository; decisione per Dallak e Pello.

**Leva 3, spinta al ritiro 33–35: NON tenuta.** Bonus di uscita 33/34/35 = 0,03/0,06/0,09 avvicina l'età di ritiro alla 2.24
(a 36 anni: 22% → 10% su Esordio), ma togliere le ultime stagioni basse alza l'OVR medio di +0,09/+0,13/+0,09/+0,25
(insieme di taratura 60,3M). Servirebbe ricentrare `cBias`: è una ricalibrazione, non una leva.

**Leva 4 (carico, salaryPct, budget di crescita):** solo proposta, nessuna modifica.


**7 dic 2026 (decisione di Pello, widget t330s1727).** La 2.26 non si attiva ora: #172 e #174 restano in bozza
e si attiveranno insieme, solo dopo un ok esplicito successivo. Il test statistico P0-LIFE non pretende più
0 lab-miss (`potential ≥ 85` e picco ≤ potenziale−8) su 1.000 semi fissi: su 5.000 carriere Pro (stesso schema,
semi `(i+1)*1000+17`) deve valere `labMiss / nHi ≤ 2,0%`, con `nHi` (potenziali ≥ 85) almeno 400. I controlli
sull'età e la fascia ufficiale dei bust 12–18% restano. Soglia scelta da Dallak (review #174): sta sopra il bordo
Wilson della coda 2.26 attuale (~1,01%) e intercetta un raddoppio. La differenza con la 2.24 (~0,13%) resta
documentata, non nascosta. Nessun cambiamento al motore in questo punto; `SAVE_VERSION` resta 11.
