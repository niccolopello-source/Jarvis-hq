# PIVOT 23 — registro di sviluppo

Aggiornato il 13 dicembre 2026. Non è un comunicato. È il diario di cosa è in produzione, cosa è aperto e cosa non è stato fatto.

## In produzione

- `7b5d6ad` — merge della [#185](https://github.com/niccolopello-source/Jarvis-hq/pull/185). Testi a schermo. Il bundle live di pivot23.com contiene «Choice pending», «Next season», «three-point shot», «The team is already». Non contiene «Decision waiting», «Following season», «job of management».
- Prima, `bcede49`: le quattro porte Storia, Anno, Lega, Vita. `SAVE_VERSION` 11. Motore invariato.

## Aperto

- [#186](https://github.com/niccolopello-source/Jarvis-hq/pull/186) — il picco si legge dalle stagioni già giocate. L'e2e del 13 dicembre è rosso: il paragrafo dentro `.trajectory-read` ha contrasto 3.92 su 4.5 (axe, Vita, italiano e inglese). Non unita. La correzione toglie lo sfondo chiaro dietro il testo.
- [#172](https://github.com/niccolopello-source/Jarvis-hq/pull/172) e [#174](https://github.com/niccolopello-source/Jarvis-hq/pull/174) — motore 2.26, bozze. Non unite: cambiano la simulazione. Serve una carriera di regressione prima di qualsiasi merge.
- Le altre bozze marcate «non unire» restano chiuse al merge.

## Lingua, 13 dicembre, secondo giro

Chiavi italiane invariate, quindi i salvataggi vecchi trovano ancora la frase. Cambiano solo i valori inglesi e spagnoli.

- Inglese: 28 «the job» riscritti. Il catalogo inglese non ne ha più. Il test lo blocca.
- Spagnolo: 31 calchi di «oficio» riscritti. Restano quattro usi idiomatici, elencati nel test: «Es oficio, en el momento justo», «Durar ya es un oficio», «aprender el oficio», «El resto es oficio».
- Italiano: circa 190 «mestiere» nelle fonti. Sono le chiavi del catalogo. Non sono stati sostituiti in blocco.

## Prossimo giro

1. Unire #186 se la CI è verde e fumare il sito.
2. Non aprire il motore 2.26 senza una batteria di carriere.
3. Le frasi italiane con «mestiere» si toccano solo a piccole mani, tenendo la chiave vecchia nel catalogo per i salvataggi.
