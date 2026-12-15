# PIVOT 23 — registro di sviluppo

Aggiornato il 15 dicembre 2026. Il motore 2.26 è in produzione dalla #172. L'audit linguistico non è chiuso. La #174 non è unita e non si unisce intera. New York e New Orleans non diventano più «Novità».

## Scheda di fine carriera

Due difetti di lettura. Nessun redesign, nessuna stella, nessun cambio di motore.

- Un nome di 32 caratteri senza spazi veniva tagliato: la scheda ha `overflow: hidden` e il nome non andava a capo. Ora il nome e la riga sotto vanno a capo.
- In cinese l'archivio scriveva `3 个冠军` con uno spazio, e l'età di fine carriera `19–36 岁`. Il classificatore si attacca al numero, come già fa `countWord`. Italiano, inglese e spagnolo tengono lo spazio.

Il merge è `318cc34`, pull request [#202](https://github.com/niccolopello-source/Jarvis-hq/pull/202), head `0547340`. I check richiesti erano verdi: e2e 13m47s, 14m48s e 14m20s, statistica 6m13s, 6m7s e 5m55s. Deployment `dpl_BS3nuvv2Xb3tjmfb728Aj9Yj1hQN`, READY. Smoke su pivot23.com, HTML `last-modified` Tue, 15 Dec 2026 10:36:18 GMT. `index-CY_JXWxD.js` ha il lookbehind nuovo, `passa|chiude|va avanti`, `setPointerCapture` due, `data-door` due, `2.26.0-beta` e «Scambio di ciclo» due. `index-BwJ0jqkH.css` ha `overflow-wrap:anywhere` su `.result-name` e `.result-span`. `narrative-DNhwek5y.js` è lo stesso hash della #200.

## Estate 2.26, separata dalla #174

Il confronto `5f87874...c3edb79` è ancora un pacchetto: durabilità, porte playoff, filtro dell'estate, e i testi di serie e verdetto già entrati con la #196. Si tiene solo l'estate, e solo in una forma che non aggiunge un tiro.

- Durabilità: fuori. Il tiro da rookie resta una sola `randInt`, ma il valore cambia (`42+randInt(0,24)` al posto di `48+randInt(0,12)`) e le partite perse si spostano. La misura sul tree della #174, prima di #196 e #197, 200 carriere per difficoltà, semi `1700000–1700199`: picchi quasi fermi, disponibilità giù di meno di un punto, divario fragile/durevole più largo. Non è una prova sul main attuale. Non basta per aprire una PR.
- Porte playoff: fuori. Il filtro entra in `takeFrom` e `fillThree`, che possono chiamare `rng()` un numero di volte diverso. Non è neutro.
- Estate: `summerFeel` pesca ancora una volta dal pozzo intero. Se la riga ripete una clausola del fatto, o parla di staff dopo un'estate in strada, a schermo esce un'altra riga dello stesso pozzo. Nessun secondo tiro. `rngState` e `heardLines` restano quelli della riga pescata. Una carriera 2.24 non passa dal filtro. Nessuna chiave italiana nuova. I quattro hash di resume 2.24 coincidono ancora.
- Lingue: sulle 8 carriere del harness, spagnolo e cinese proprio sono `33642/33642`. Il test ora fallisce se manca una riga, se resta un token, o se un catalogo perde `New York` o `New Orleans`. Inglese sul corpus più largo: `85012/85012`. Non è una revisione di madrelingua. L'audit non è chiuso.

Prove locali su questo branch, non i check di GitHub: `pnpm test` 540 verdi e `test:point4` 9 verdi. eslint sui file toccati e `tsc --noEmit` puliti. `test:stats` e l'e2e di produzione non sono stati lanciati qui: li fa la CI.

Il merge è `3ec9976`, pull request [#200](https://github.com/niccolopello-source/Jarvis-hq/pull/200), head `c335a0a`. I check richiesti erano verdi: e2e 15m58s, 15m17s e 14m44s, statistica 6m14s, 8m13s e 7m48s. Deployment `dpl_w6UtqXBd6ynMdc8jh3MMuhAq1QQf`, READY. Smoke su pivot23.com, HTML `last-modified` Mon, 14 Dec 2026 21:25:32 GMT. `index-DMw7EyOv.js` ha il lookbehind nuovo una volta e il vecchio zero; restano `passa|chiude|va avanti`, `setPointerCapture` due, `data-door` due, `2.26.0-beta` e «Scambio di ciclo» due. `narrative-DNhwek5y.js` ha `2.26.0-beta` e, una volta ciascuno, i filtri `campett|asfalto`, `senza pubblico|stanza senza` e `staff|palestra|specchio`. La riga «Sei tornato più leggero» resta nel pozzo. La #184 è stata chiusa: la mappa è `display: none` sotto i 1100px di altezza desktop, e il branch era in conflitto. La #174 resta aperta e non si unisce.

## Nomi delle città, in produzione

`nx` in italiano tagliava `New York` e `New Orleans` come se `New` fosse la fine di una frase, e la parola chrome `new` diventava `novità`. Il taglio ora esige che il pezzo a sinistra abbia già uno spazio. Un `new` isolato resta `novità`.

Il merge è `b605436`, pull request [#197](https://github.com/niccolopello-source/Jarvis-hq/pull/197), head `3fe3c5b`. I check richiesti erano verdi: due e2e (14m42s, 14m32s) e due batterie statistiche (5m5s, 6m12s). Deployment `dpl_DZWG5jsoAFHkBrhQmdPs66D25gJ1`, READY. Smoke su pivot23.com, HTML `last-modified` Mon, 14 Dec 2026 16:31:20 GMT. `index-Dpt40SEL.js` ha il nuovo lookbehind una volta e il vecchio zero volte; restano `passa|chiude|va avanti`, `setPointerCapture` due, `data-door` due, `2.26.0-beta` e «Scambio di ciclo». `narrative-D8pKEBff.js` è ancora lo stesso hash.



## Holdout Esordio, main `0039a87`

Semi nuovi `1600000–1600999`, 1.000 carriere Esordio, percorso a rotazione, draft casuale. Picco salvato ≥ potenziale+3: 102/1000 = 10,2% (intervallo 95% 8,3–12,1). Età sopra 36: zero. Salti di overall sopra 6: zero. Il bordo 7,3% del campione precedente non si ripete. Il motore non si ritocca per quel bordo.

## Testo 2.26, in produzione

Dalla #174, solo due pezzi. Nessuna leva di durabilità, nessun filtro dell'estate, nessuna porta playoff nuova.

- Una serie persa scrive il punteggio dal nostro lato (`1-4`). Quattro frasi in cui l'avversario è il soggetto di quel punteggio («$OPP passa $SCORE») escono dal pozzo delle carriere 2.26. Restano nel pozzo delle carriere vecchie. Non si aggiunge una frase: le altre 13 sono già nei cataloghi.
- Due o più Sixth Man, o una finale, non chiudono più come «Carriera in ombra» se il punteggio era quello. I verdetti usati esistono già.
- 120 carriere, 30 per difficoltà, semi `1700000` e seguenti: picco, overall, potenziale, età, premi, partite, lega e stato RNG identici al main. I verdetti di quel campione non si sono mossi. Il caso sintetico del test sì.



Il merge è `e2a3935`, pull request [#196](https://github.com/niccolopello-source/Jarvis-hq/pull/196), head `32d1ffb`. I check richiesti erano verdi: tre e2e (14m3s, 13m47s, 13m37s) e tre batterie statistiche (8m55s, 6m8s, 5m50s). Deployment `dpl_Dp6d3G8JGFv21PH92orXr2WNZDCv`, READY. Smoke su pivot23.com, HTML `last-modified` Mon, 14 Dec 2026 16:16:02 GMT, cache MISS. `index-CuihpQVJ.js` contiene il filtro `passa|chiude|va avanti`. `narrative-D8pKEBff.js` è lo stesso hash della #172. `setPointerCapture` e `data-door` ancora due. `2.26.0-beta` ancora una volta.

## Motore 2.26, in produzione

Il merge è `2a4b6bd`, pull request [#172](https://github.com/niccolopello-source/Jarvis-hq/pull/172), head `e058417`. I check richiesti su quel head erano verdi: tre e2e di produzione (13m54s sul push, 14m54s sulla pull request, 14m20s sul mirror dei docs) e tre controlli statistici (6m3s / 6m49s / 7m11s). Il primo push, `5836507`, era rosso su un solo e2e: il seme 4242 non è più EuroLega. Non è stato unito. Deployment produzione `dpl_4jFvi5S2uUSqvg5kbvJTLakkQKSf`, READY. Il registro [#195](https://github.com/niccolopello-source/Jarvis-hq/pull/195) è `0039a87`, deployment `dpl_GRELX7xDKeHCieqGDnfK6Ze749Fx`, READY. Lo stesso `index-DSPKBehw.js` è ancora sul sito (HTML `last-modified` Mon, 14 Dec 2026 15:54:44 GMT).

- `index-DSPKBehw.js`: `2.26.0-beta` una volta, `setPointerCapture` due, `data-door` due, «Scambio di ciclo tra» e «Scambio di ciclo:», chiavi «cede il mestiere» e «Giovane per veterano» ancora presenti, chiavi inglesi «The voice becomes part of the job.» e «The job is already working.» quattro volte, letture «The voice becomes part of the work.» e «The role is already working.» una volta. `ITA` ancora nel bundle.
- `narrative-D8pKEBff.js`: `engine226` è `` `on` ``, la porta è `engine226===on` e `engineVersion >= 2.26.0`. «Your peak is not written yet.» c'è. La stringa `2.24.0` resta, per il confronto.
- `catalog-en-DfiWs2O0.js`: «swap cycles» e «A cycle swap», zero «gives up youth».
- `catalog-es-aaqhLGAP.js` e `catalog-zh-BUzt4S2X.js` hanno lo stesso hash della #193: «cierran un ciclo» e «完成一轮交换», zero «juventud» e zero «送出年轻».

Le carriere già salvate tengono il loro `engineVersion`. Una carriera nuova nasce `2.26.0-beta`. `SAVE_VERSION` 11 e `LIVE_SAVE_VERSION` 2 non cambiano. La #174 resta fuori.

## Motore 2.26, prove prima del merge

Il branch è stato allineato a main `0f36104` con un merge, senza rebase forzato. `SAVE_VERSION` 11 e `LIVE_SAVE_VERSION` 2 non cambiano. Le carriere 2.24 tengono `engineVersion` e non leggono il Career State.

Prove su questo branch, semi nuovi, non i set di taratura:

- `engine-226.test.ts`, `legacy-saves.test.ts`, `rng-determinism.test.ts`: 27/27. I quattro hash di resume 2.24 coincidono ancora.
- 300 carriere per difficoltà, semi `1400000–1400299`, `1401000–1401299`, `1402000–1402299`, `1403000–1403299`, stesso seme su 2.24.0-beta e 2.26.0-beta. `playCareerSim`, ruolo a rotazione, percorso NCAA/Europa/G League, draft casuale. Tempo 59 s.
  - Picco medio 2.26 meno 2.24: Esordio +0,19, Pro −0,08, All-Star −0,44, Leggenda −0,34.
  - Stagioni con picco salvato ≥ potenziale+3: 2.24 è 0, perché il tetto è potenziale+1,4. 2.26: 14,0% / 11,7% / 9,0% / 11,3%. Il 14% di Esordio su 300 è rumore: su altri 1.000 semi `1500000–1500999` Esordio è 9,1% (intervallo 95% 7,3–10,9). Unito ai 300, 133/1300 = 10,2%.
  - Sesto uomo insieme ad All-Star o All-NBA Third: 2.24 ha 1 / 8 / 30 / 39 casi. 2.26 ne ha zero.
  - MVP a carriera: Esordio 22,7%→27,7%, Pro 7,7%→10,3%, All-Star 3,7%→6,3%, Leggenda 6,3%→3,7% (la leva −2,5).
  - Salti di overall sopra 6, età sopra 36, picco sotto una stagione già giocata: zero in tutto il campione.
- La #174 non entra in questo merge. La durabilità più larga cambia il numero pescato, anche se la chiamata resta una.
- L'e2e `career-doors-hybrid` chiedeva che il seme 4242 finisse in EuroLega. Su 2.24 lo è; su 2.26 è NBA. Non è un invariante: EuroLega resta nel campione (9 semi su 1–80). Il fixture ora usa il seme 9, che su 2.26 è EuroLega e ha classifica, premi e campione. Il test locale delle due leghe è passato.

## In produzione

- `b5e4b2d` — merge della [#193](https://github.com/niccolopello-source/Jarvis-hq/pull/193). I check richiesti sul head `5d1b2ea` erano verdi prima del merge (tre e2e, 13m41s / 13m43s / 14m13s, e tre controlli statistici). Deployment produzione `dpl_CkYfy1mtcDnCDJ7HHniyS4xfaE9t`, READY. Smoke su pivot23.com, HTML `last-modified` Mon, 14 Dec 2026 00:25:16 GMT. `index-Dahj7rZV.js` ha «Scambio di ciclo tra» e «Scambio di ciclo:», e ancora le chiavi «cede il mestiere» e «Giovane per veterano». `catalog-en-CibCKIMA.js` ha «swap cycles» e «A cycle swap», zero «gives up youth». `catalog-es-aaqhLGAP.js` ha «cierran un ciclo», zero «juventud». `catalog-zh-BUzt4S2X.js` ha «完成一轮交换», zero «送出年轻». La mappa `ITA` / `ESP` / `NGR` è nel bundle. `data-door` e `setPointerCapture` ancora due.

- `baf379a` — merge della [#191](https://github.com/niccolopello-source/Jarvis-hq/pull/191). Deployment produzione `dpl_EUHyt4rsZd83vpuZzs5gpoGUdNBE`, READY, alias pivot23.com. HTML `last-modified` Sun, 13 Dec 2026 23:37:02 GMT. I check richiesti sul head `09aedf7` erano tutti verdi prima del merge (tre e2e di produzione, 14m55s / 14m30s / 14m48s, e tre controlli statistici). Vercel preview verde. Non è stato forzato. Smoke dei bundle live:
  - `index-BCXjcBUQ.js`: le chiavi «The voice becomes part of the job.» e «The job is already working.» ci sono ancora, quattro volte ciascuna (catalogo inverso più le tre lingue a schermo). Una volta ciascuna, le letture nuove: «The voice becomes part of the work.», «The role is already working.», «La voz pasa a ser parte del trabajo.», «El rol ya funziona.», «你的声音变成了工作的一部分。», «这个角色已经奏效。», «La voce diventa parte del lavoro.», «Il ruolo funziona già.», «la lega ti guarda dall'alto», «come il gioco ti sta formando». `data-door` e `setPointerCapture` ancora due. Zero «Decision waiting» e «job of management».
  - `narrative-DwerFhAG.js` è lo stesso hash della #189: le fonti italiane non sono state rinominate. Ci sono «Your peak is not written yet.» e «La defensa es la identidad». Non c'è «el oficio de este equipo».
  - `catalog-en-qDNIonOg.js` e `catalog-es-hPPIvfXL.js` invariati: zero «the job» nel catalogo inglese; «doesn't apologize» quattro volte, solo dove l'italiano è «non si scusa» o «non chiede scusa»; «oficio» quattro volte, gli idiomi già rivisti. «doesn't want excuses» e «la liga te mira desde arriba» ci sono.
  - `catalog-zh-Cz7D-PoW.js` è il chunk nuovo: «联盟居高临下» una volta, «教练组不接受借口» una volta, zero «教练组不会为此道歉» e zero «职业居高临下».
- `f239ee5` — merge della [#189](https://github.com/niccolopello-source/Jarvis-hq/pull/189). Deployment produzione `dpl_J8woCBVLBuVfztCEWHJ6q7Tb3jn8`, READY. Smoke: `catalog-en-qDNIonOg.js` ha «doesn't want excuses» e zero «the job» nei valori; «doesn't apologize» resta solo dove l'italiano è «non si scusa» o «non chiede scusa». `catalog-es-hPPIvfXL.js` ha «no pide excusas» una volta e i quattro «oficio» idiomatici. `catalog-zh-DBBxLbxJ.js` ha «不接受借口». `narrative-DwerFhAG.js` ha «La defensa es la identidad» e non «el oficio de este equipo». Porte, traiettoria e `setPointerCapture` ci sono ancora in `index-CoBQxxzN.js`.
- `3d0e721` — merge della [#187](https://github.com/niccolopello-source/Jarvis-hq/pull/187). Deployment produzione `dpl_2VbbUHqhf4sKMteFjRdMSweuCHzr`, READY, alias pivot23.com (HTML `last-modified` 17:19:50Z). Smoke dei bundle `index-CmhAuv_q.js`, `catalog-en-Bm7tB8Cw.js`, `catalog-es-BsqOYcTQ.js`, `narrative-BPW5Ubsx.js`:
  - catalogo inglese: zero valori con «the job». Ci sono le riscritture «Then you manage the game, you don't dominate it.», «Now the game is choosing what not to do.», «The league starts now.», «You do the work.»
  - catalogo spagnolo: «oficio» resta solo nei quattro idiomi rivisti («El resto es oficio», «Es oficio, en el momento justo», «Durar ya es un oficio», «aprender el oficio»). Ci sono «Un sueldo de verdad», «cede experiencia», «Haces el trabajo».
  - restano traiettoria e porte della #186 (`Your peak is not written yet.`, `data-door`, `setPointerCapture`) e il chrome della #185 («Choice pending», «Next season», «The team is already»). Non ci sono «Decision waiting», «Following season», «job of management».
- `acbab61` — merge della [#186](https://github.com/niccolopello-source/Jarvis-hq/pull/186), sotto la #187. I check sul commit `300b62a` erano verdi (due e2e di produzione e i controlli statistici). Anche l'e2e di main su `acbab61` è passato.
- `7b5d6ad` — merge della [#185](https://github.com/niccolopello-source/Jarvis-hq/pull/185). Prima ancora `bcede49`: le quattro porte Storia, Anno, Lega, Vita. `SAVE_VERSION` 11. Motore invariato.

## Cosa ha portato la #186

La traiettoria mostra solo il miglior overall delle stagioni già chiuse. Zero stagioni: nessuna cifra. Una o due: fascia ±8. Da tre a cinque: ±4. Dalla sesta: il numero secco, senza fascia. Non legge il potenziale e non promette il futuro. Il `displayedPeak` in fondo carriera resta il massimo della tabella.

Il pannello attributi della carriera finita sta sopra la scheda, non in fondo. Il contrasto del testo è stato corretto togliendo lo sfondo chiaro (axe era a 3.92 su 4.5).

Il dialog «Annulla» non usa un lucchetto a tempo. Il puntatore viene catturato fino al `pointerup`, e il dialog si smonta solo dopo quel gesto, così il click non cade su «Un'altra vita». L'80 ms è stato scartato.

Motore, `peakOverall`, potenziale, RNG e salvataggi non sono stati toccati.

## Cosa ha portato la #187

Solo valori inglesi e spagnoli. Le chiavi italiane restano, così i salvataggi vecchi trovano ancora la frase.

- Inglese: 28 «the job» nel catalogo narrativo, riscritti (the game, the assignment, the work, the league, the routine, the point). Il test fallisce se ne torna uno nei valori.
- Spagnolo: 31 calchi di «oficio» riscritti. Restano quattro usi idiomatici, fissati nel test.
- Italiano: circa 190 «mestiere» sono chiavi. Non sono stati sostituiti in blocco.

CI sul commit `e92dac0`, prima del merge: tre «lint, types, unit, build, e2e» verdi (due workflow app, più il mirror docs-only) e tre controlli statistici verdi. Vercel preview verde. Non è stato forzato.

## Residui di lingua, non chiusi

- Le due frasi «The voice becomes part of the job.» e «The job is already working.» non sono scritte dalle carriere nuove. Stanno solo nel catalogo inverso e nella fixture dei salvataggi inglesi vecchi. La chiave resta il byte nel salvataggio, anche nel bundle di produzione. A schermo, se un vecchio salvataggio le riapre: EN «part of the work» / «The role is already working.»; IT «La voce diventa parte del lavoro.» / «Il ruolo funziona già.»; ES «parte del trabajo» / «El rol ya funciona.»; ZH «工作的一部分» / «这个角色已经奏效。». Questo è in produzione dalla #191. Non è un permesso di rinominare le chiavi.
- Due personificazioni italiane, fuorvianti, corrette solo in lettura. La riga salvata non cambia. «il mestiere ti guarda dall'alto» si legge «la lega ti guarda dall'alto». «come il mestiere ti sta attraversando» si legge «come il gioco ti sta formando». Il cinese di quella riga non dice più che la professione ti guarda: dice 联盟. Inglese e spagnolo erano già «the league» / «la liga». Anche questo è in produzione dalla #191.
- Il conteggio precedente, «circa 143» e «circa 106 / 50», è sostituito dal conteggio esatto più sotto: 138 stringhe, 79 / 45 / 13 / 1. «Un mestiere di gestione» resta: la frase dopo parla del corpo, e non è un fatto falso.
- L'audit non è completo. Le chiavi italiane non si rinominano.

## Audit «mestiere», conteggio esatto

138 stringhe italiane uniche tra virgolette, fuori dai cataloghi tradotti e dai test. Non si sovrappongono. Le quattro regex di lettura e il commento nel motore non sono frasi.

- Naturali, voce del gioco: 79. Idiomi («imparare il mestiere», «per mestiere», «il resto è mestiere», «un mestiere da veterano») e scelte brevi. Restano.
- Rigide ma corrette: 45. «Il mestiere» è il soggetto astratto («il mestiere, qui, è…»). Il senso è il lavoro, non un fatto falso. Non sono state toccate per uniformità.
- Già riscritte in lettura, chiave tenuta: 13. Le due personificazioni, le righe «nudo» e «fatto mestiere».
- False a schermo, una: `world.ts`, pool `COPY_TRADE_AGE`. «$FROM cede gli anni, $TO cede il mestiere: $A per $B.» Il pool scatta se uno dei due ha ≤24 anni e l'altro ≥28, ma non ordina chi è il giovane. A può essere l'uno o l'altro. Inglese, spagnolo e cinese ripetevano la direzione («youth» / «juventud» / «年轻»). La sorella senza «mestiere», «Giovane per veterano: $A a $TO, $B a $FROM», ha lo stesso difetto.

In questo branch le due chiavi restano i byte salvati. A schermo: «Scambio di ciclo tra …» e «A cycle swap». Test `age-swap trade lines`. Nessuna sostituzione globale.

## Nazionalità: soluzione, non implementata sui nomi

Il giocatore ha un id stabile (`Italia`, `USA`, …, 18 valori in `NATIONALITIES`). L'etichetta passa da `nationLabel`. La bandiera è `FlagMark` sullo stesso id. `freshPlayer` salva l'id. Il default di simulazione è `pick(NATIONALITIES).id`: allungare l'elenco cambierebbe la distribuzione.

I codici vecchi (`ITA`, `ESP`, …) erano già tradotti da `nationLabel`, ma `FlagMark` confrontava la stringa grezza e cadeva sulla bandiera generica. In questo branch `canonicalNation` è condiviso: lo schermo mostra la bandiera dell'id stabile, il salvataggio resta `ITA`. Non è una migrazione.

Le CPU non hanno nazionalità. `makeStar` chiama `newName`: `pick(FIRST)` e `pick(LAST)` su un pool unico, fino a 24 tentativi, poi `pick(ROOKIE_NAMES)` e `randInt`. Ogni `pick` consuma il RNG. Un pool per nazione, anche con lo stesso numero di chiamate, cambia il nome e quindi lo stato della lega.

Soluzione che non si implementa qui, perché è una decisione di prodotto e non un bug: non si tocca `newName`. Se un giorno una CPU deve avere una bandiera, la si deriva a schermo dal nome già pescato, con una tabella pura, senza campo nuovo nel salvataggio e senza una chiamata RNG in più. I nomi già salvati restano. Non si riassegna la nazionalità del giocatore.

## Motore 2.26, stato prima di questa validazione

La sezione in cima sostituisce questo blocco. Qui resta il quadro di allora: #172 head `1ec6b73`, #174 head `987d69a`, merge-base `ffb6517`. Il sì per provare la 2.26 è arrivato dopo. La #174 resta fuori.

- Dietro/avanti rispetto a main: 24 / 10. Merge-base `ffb6517`. `SAVE_VERSION` 11. `LIVE_SAVE_VERSION` 2. Il campo `cs?` è additivo.
- Cosa cambia, solo se `engineVersion >= 2.26.0`: Career State (morale di scelta, tetto per difficoltà, `liftSoft`), Sesto Uomo escluso se c'è All-Star o All-NBA Third nella stessa stagione, MVP Leggenda −2,5. I termini morale/fiducia della 2.25 si spengono per non contarli due volte.
- La #174, solo sulle carriere 2.26, aggiunge: tiro di durabilità più largo (stessa chiamata `randInt`, intervallo diverso, quindi un altro numero), partite perse legate alla durabilità, verdetto che non chiude un Sesto Uomo o una finale come «Carriera in ombra», porte playoff e frasi estive filtrate. Le carriere 2.24 non leggono questi rami.
- Salvataggi: sul branch, `legacy-saves.test.ts` è 20/20, compresi i resume 2.20–2.25 sotto il motore 2.26. I quattro hash `MAIN_2_24_RESUME` (4101 `cad46aca4c8420ee`, 4202 `97434eff3be4bea2`, 4303 `0818ed7f6dcb935a`, 4404 `7c47d267ec478978`) ricalcolati sul main di oggi, con lo stesso flusso, coincidono. Non è stata rilanciata la batteria statistica da quattro minuti.
- La #172 aggiunge attese da 200 ms nel test e2e `save-safety`, non nel prodotto. Il dialog in produzione usa già `setPointerCapture`. Un merge non deve reintrodurre un lucchetto a tempo nel componente.
- Test isolati, senza merge: sul head `1ec6b73`, `engine-226.test.ts` e `legacy-saves.test.ts` 20/20. Sul head `987d69a`, `engine-226-expansion.test.ts` e `engine-226-narrative.test.ts` 6/6.

Piano prima di qualsiasi merge, e solo dopo un sì esplicito: rebase sul main del momento; rieseguire golden 2.24, determinismo, resume e la batteria statistica; controllare che le frasi nuove della #174 abbiano le chiavi EN/ES/ZH; non attivare la 2.26 per le carriere già salvate.

## Qualità di gioco, problemi riproducibili

Non è una lista di gusti. Due fatti, entrambi a schermo, corretti in questo branch e coperti da test: lo scambio che assegna la gioventù al lato sbagliato, e la bandiera generica sui codici `ITA`/`ESP`/… mentre l'etichetta era già quella giusta.

Non è emerso un crash di onboarding, un buco nel draft o un errore di salvataggio nuovo. Il dialog «Annulla» è già a `setPointerCapture` dalla #186. Le porte, la traiettoria e le lingue EN/ES/ZH del catalogo narrativo sono in produzione dalla #191.

## Prossimo giro

1. Le altre 124 frasi con «mestiere» (79 naturali, 45 rigide) non si toccano se non diventano false. Le chiavi non si rinominano.
2. I nomi delle CPU restano il pool unico. Una bandiera derivata dal nome è una decisione, non un ritocco del RNG.
3. La #172 è in produzione. La #174 si misura da sola, sulla durabilità, dopo un rebase su questo main. Non si unisce nel stesso passo.
4. Nessuna candidatura, nessuna spesa. Code & Create 2027 è nel tracker. I Webby del 18 dicembre 2026 sono a pagamento.
