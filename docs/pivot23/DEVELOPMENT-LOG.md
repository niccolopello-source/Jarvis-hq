# PIVOT 23 — registro di sviluppo

Aggiornato il 14 dicembre 2026. La [#191](https://github.com/niccolopello-source/Jarvis-hq/pull/191) è in produzione. L'audit linguistico non è chiuso: le chiavi italiane con «mestiere» restano, e due chiavi inglesi vecchie restano i byte del salvataggio.

## In produzione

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
- Classificazione delle 143 frasi italiane uniche con «mestiere» nelle fonti del motore (167 occorrenze tra virgolette, fuori dai cataloghi tradotti). Non è stata fatta una sostituzione di massa.
  - Naturali o voce del gioco: circa 106. «Imparare il mestiere», «un mestiere da veterano», «il resto è mestiere». Restano.
  - Comprensibili ma rigide: circa 50 con «il mestiere,» come soggetto astratto. Restano, finché non sono false.
  - Già riscritte in lettura, chiave vecchia tenuta: le righe con «nudo» e «fatto mestiere» che stanno in `IT_LINE_REWRITES`.
  - Fuorvianti, toccate: solo le due personificazioni sopra. «Un mestiere di gestione» resta in italiano; in inglese è già «managing your body».
- L'audit non è completo. Le chiavi italiane non si rinominano.

## Nazionalità: architettura, nessuna modifica al generatore

Il giocatore ha un id stabile (`Italia`, `USA`, …, 18 valori in `NATIONALITIES`). L'etichetta a schermo passa da `nationLabel` (IT/EN/ES/ZH). La bandiera è `FlagMark` sullo stesso id, non sull'etichetta tradotta. I 18 id hanno un `case` in `flagArt`. Le CPU della lega non hanno nazionalità: `makeStar` chiama `newName`, che fa `pick(FIRST)` e `pick(LAST)` su un pool unico. Ogni `pick` consuma il RNG.

Un pool di nomi per nazione, anche con lo stesso numero di chiamate, cambierebbe la stringa pescata e quindi lo stato della lega e le impronte delle carriere. Non è stato implementato. Proposta, ferma qui: tenere gli id, le etichette e le bandiere come sono; se un giorno i nomi devono seguire la nazione, serve un motore nuovo con le golden di regressione, non un ritocco del `pick` attuale. I salvataggi esistenti non vanno riscritti.

## Motore 2.26, ancora no

- [#172](https://github.com/niccolopello-source/Jarvis-hq/pull/172), bozza, head `1ec6b73`. Il testo dice di non unire senza Pello. `ENGINE_VERSION` 2.26.0-beta e `TUNING.engine226` acceso: il merge attiverebbe la 2.26 solo per le carriere nuove. I salvataggi 2.24 tengono il loro `engineVersion`. `SAVE_VERSION` 11. Il merge-base con il main di oggi è ancora `ffb6517`, venti commit indietro.
- [#174](https://github.com/niccolopello-source/Jarvis-hq/pull/174), bozza impilata sul branch della #172, non su main. Durability e altre frasi. Non unita.
- Raccomandazione: non unire. Prima l'approvazione di Pello, poi un rebase sul main attuale e una batteria di carriere di regressione. Non è stata eseguita su questo branch.

## Prossimo giro

1. Le altre frasi con «mestiere» si toccano solo se sono false, tenendo la chiave.
2. I nomi per nazione restano una proposta. Non si tocca `newName` senza le golden.
3. Non aprire il motore 2.26 senza l'approvazione esplicita e senza carriere di regressione sul main attuale.
4. Il pacchetto candidature resta documentazione. Code & Create 2027 ha una riga nel tracker, letta dal sito ufficiale il 14 dicembre 2026. Nessuna submission, nessuna spesa. La scadenza Webby del 18 dicembre 2026 è a pagamento: non si decide da qui.
