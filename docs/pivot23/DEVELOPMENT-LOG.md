# PIVOT 23 — registro di sviluppo

Aggiornato il 13 dicembre 2026, dopo il merge della #189 e lo smoke di produzione. Non è un comunicato. È il diario di cosa è in produzione, cosa è aperto e cosa non è stato fatto.

## In produzione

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

- Due chiavi inglesi nel catalogo italiano legacy, non valori del catalogo EN: «The voice becomes part of the job.» e «The job is already working.». Cambiare la chiave romperebbe i salvataggi. Vanno trattate a parte, tenendo la chiave vecchia.

L'audit di lingua non è completo.

## Non unito, e perché

- [#172](https://github.com/niccolopello-source/Jarvis-hq/pull/172) e [#174](https://github.com/niccolopello-source/Jarvis-hq/pull/174) — motore 2.26, bozze. Il testo della #172 dice di non unire senza l'approvazione di Pello. La base è ancora un main vecchio. Le carriere nuove passerebbero al 2.26; i salvataggi 2.24 resterebbero. `SAVE_VERSION` 11 non cambia. Non unite.
- Le altre bozze marcate «non unire» restano chiuse al merge.

## Prossimo giro

1. Le frasi italiane con «mestiere» si toccano solo a piccole mani, tenendo la chiave vecchia.
2. Nazionalità: i 18 id hanno già etichetta IT/EN/ES/ZH e una bandiera geometrica in `FlagMark`. I nomi dei giocatori non seguono la nazione. Gli id non si rinominano. Un pool di nomi nuovo muove il RNG delle carriere nuove: non va fatto senza il test delle impronte golden.
3. Non aprire il motore 2.26 senza l'approvazione esplicita e senza carriere di regressione sul main attuale.
4. Il pacchetto candidature (Day of the Devs, Code & Create, BIG Festival) resta documentazione. Nessuna submission, nessuna spesa.
