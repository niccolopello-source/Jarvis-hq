# PIVOT 23 — registro di sviluppo

Aggiornato il 13 dicembre 2026, dopo il merge della #186. Non è un comunicato. È il diario di cosa è in produzione, cosa è aperto e cosa non è stato fatto.

## In produzione

- `acbab61` — merge della [#186](https://github.com/niccolopello-source/Jarvis-hq/pull/186). Deployment produzione `dpl_3kypLhT2TGLgqvvWzCWDNFYw6i3o`, stato READY, alias pivot23.com. Smoke del bundle `index-CMfp_TNS.js` + `narrative-BPW5Ubsx.js`: ci sono «Your peak is not written yet.», «Best overall so far», «The trajectory is taking shape», «Il picco non è ancora scritto.», `door-bar`, `data-door`, `setPointerCapture`. Restano i testi della #185 («Choice pending», «Next season», «The three-point shot», «The team is already»). Non ci sono «Decision waiting», «Following season», «job of management».
- `7b5d6ad` — merge della [#185](https://github.com/niccolopello-source/Jarvis-hq/pull/185), sotto la #186. Prima ancora `bcede49`: le quattro porte Storia, Anno, Lega, Vita. `SAVE_VERSION` 11. Motore invariato.

## Cosa ha portato la #186

La traiettoria mostra solo il miglior overall delle stagioni già chiuse. Zero stagioni: nessuna cifra. Una o due: fascia ±8. Da tre a cinque: ±4. Dalla sesta: il numero secco, senza fascia. Non legge il potenziale e non promette il futuro. Il `displayedPeak` in fondo carriera resta il massimo della tabella.

Il pannello attributi della carriera finita sta sopra la scheda, non in fondo. Il contrasto del testo è stato corretto togliendo lo sfondo chiaro (axe era a 3.92 su 4.5).

Il dialog «Annulla» non usa più un lucchetto a tempo. Il puntatore viene catturato fino al `pointerup`, e il dialog si smonta solo dopo quel gesto, così il click non cade su «Un'altra vita». La CI sul build di produzione (run `49129850715`) ha passato `save-safety.spec.ts:78`, quello che prima restava aperto. Anche il secondo e2e e i controlli statistici erano verdi. L'80 ms è stato scartato.

Motore, `peakOverall`, potenziale, RNG e salvataggi non sono stati toccati.

## Lingua, #187, non ancora in produzione

La [#187](https://github.com/niccolopello-source/Jarvis-hq/pull/187) riscrive solo valori inglesi e spagnoli. Le chiavi italiane restano, così i salvataggi vecchi trovano ancora la frase.

- Inglese: 28 «the job» nel catalogo narrativo. Il test fallisce se ne torna uno.
- Spagnolo: 31 calchi di «oficio» riscritti. Restano quattro usi idiomatici, fissati nel test: «El resto es oficio», «Es oficio, en el momento justo», «Durar ya es un oficio», «aprender el oficio».
- Italiano: circa 190 «mestiere» sono chiavi. Non sono stati sostituiti in blocco.

Non unita al primo giro. Il check obbligatorio «lint, types, unit, build, e2e» sul push `49124700926` è rimasto rosso anche dopo il rerun: dialog di annullamento (lo stesso flake, su un branch senza la correzione della #186), `future-save-protection` senza `live-protection`, e un byte di salvataggio diverso nel test i18n a metà carriera. Due altri e2e della stessa PR erano verdi. Non è stato forzato il merge.

Questo branch ora include `acbab61`, così il dialog corretto c'è anche qui. Il conflitto era solo `i18n.test.ts`: restano entrambi i test, quello dei calchi vietati e quello su «the job» / oficio. La CI di questo aggiornamento non è ancora un verdetto. Non va unita finché i check obbligatori non sono verdi.

Nel bundle di produzione resta una occorrenza di «the job», ma non è un valore del catalogo inglese: è la chiave legacy «The voice becomes part of the job.» in `legacy-it.ts` (e nella fixture). Cambiarla romperebbe i salvataggi. Va trattata a parte, tenendo la chiave vecchia.

## Non unito, e perché

- [#172](https://github.com/niccolopello-source/Jarvis-hq/pull/172) e [#174](https://github.com/niccolopello-source/Jarvis-hq/pull/174) — motore 2.26, bozze. Il testo della #172 dice di non unire senza l'approvazione di Pello. La base è ancora un main vecchio. Le carriere nuove passerebbero al 2.26; i salvataggi 2.24 resterebbero. `SAVE_VERSION` 11 non cambia. Non unite.
- Le altre bozze marcate «non unire» restano chiuse al merge.

## Prossimo giro

1. Aspettare la CI della #187 su questo commit. Unire solo se ogni check obbligatorio è verde, poi fumare pivot23.com e controllare che «the job» non sia più nei valori del catalogo.
2. Non aprire il motore 2.26 senza l'approvazione esplicita e senza carriere di regressione sul main attuale.
3. Le frasi italiane con «mestiere» si toccano solo a piccole mani, tenendo la chiave vecchia.
4. Nazionalità, bandiere e nomi non sono ancora iniziati.
5. Il pacchetto candidature (Day of the Devs, Code & Create, BIG Festival) resta documentazione. Nessuna submission, nessuna spesa.
