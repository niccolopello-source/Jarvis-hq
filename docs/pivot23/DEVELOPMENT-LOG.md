# PIVOT 23 — registro di sviluppo

Aggiornato il 13 dicembre 2026, dopo il merge della #187 e lo smoke di produzione. Non è un comunicato. È il diario di cosa è in produzione, cosa è aperto e cosa non è stato fatto.

## In produzione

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
- Chrome ES `sysDefense`: «La defensa es el oficio de este equipo.» EN è già «Defense is this team's identity.» Non era nel test del catalogo narrativo.
- «Lo staff non chiede scuse.» è ancora reso come se lo staff si scusasse (EN «doesn't apologize», ES «no pide perdón», ZH «不会为此道歉»). Il senso è che non chiede scuse al giocatore. La riga EN è stata toccata dalla #187 solo per «the job». Non è stato corretto in quel giro.

L'audit di lingua non è completo.

## Non unito, e perché

- [#172](https://github.com/niccolopello-source/Jarvis-hq/pull/172) e [#174](https://github.com/niccolopello-source/Jarvis-hq/pull/174) — motore 2.26, bozze. Il testo della #172 dice di non unire senza l'approvazione di Pello. La base è ancora un main vecchio. Le carriere nuove passerebbero al 2.26; i salvataggi 2.24 resterebbero. `SAVE_VERSION` 11 non cambia. Non unite.
- Le altre bozze marcate «non unire» restano chiuse al merge.

## Prossimo giro

1. Correggere «non chiede scuse» in EN/ES/ZH senza toccare la chiave italiana.
2. Il chrome ES `sysDefense` non deve restare un calco di oficio, se la frase EN è già «identity».
3. Le frasi italiane con «mestiere» si toccano solo a piccole mani, tenendo la chiave vecchia.
4. Nazionalità: 18 id già etichettati in IT/EN/ES/ZH. Bandiere e nomi per nazione non sono iniziati. Gli id non si rinominano.
5. Non aprire il motore 2.26 senza l'approvazione esplicita e senza carriere di regressione sul main attuale.
6. Il pacchetto candidature (Day of the Devs, Code & Create, BIG Festival) resta documentazione. Nessuna submission, nessuna spesa.
