> ⚠️ **BOZZA — NON PUBBLICARE.** Testo preparato da un assistente, non da un avvocato. Deve essere verificato da un legale e approvato da Pello prima di essere integrato nelle informative ufficiali (`docs/pivot23/legal/`) e prima di accendere l’invio dei pareri. Non inventa identità, indirizzo o email del titolare: restano i segnaposto già usati nelle bozze ufficiali. Data della bozza: 30 novembre 2026.

# Bozza di aggiornamento privacy — raccolta Feedback PIVOT 23

Da integrare, dopo verifica legale, nell’Informativa privacy in `docs/pivot23/legal/PRIVACY-POLICY.it.md` (e nella versione inglese). Non sostituisce il testo già in bozza.

## In breve (da aggiungere alla sezione «In breve»)

- Chi ha concluso almeno una carriera su questo dispositivo può lasciare una valutazione da 1 a 5 stelle e, se vuole, un testo di recensione (al massimo 500 caratteri). Il parere si può aggiornare una volta ogni 30 giorni.
- I **testi delle recensioni non sono pubblici**. Li possono leggere solo [TITOLARE] e chi assiste nella gestione del gioco, attraverso un pannello protetto da token e la console del database.
- Se sono state raccolte **almeno 10 valutazioni**, tutti i visitatori possono vedere la **media delle stelle** e il numero di pareri, accanto a «Pareri» in home e nella pagina Feedback. Sotto quella soglia non viene mostrato nessun numero.
- L’invio al server resta spento finché non sono pronti questo aggiornamento, il database Neon Free e le variabili di ambiente, e finché Pello non dà l’ok esplicito ad accendere la raccolta.

## Dati trattati e finalità (riga da aggiungere alla tabella della sezione 3)

| Dati | Dove | Finalità | Base giuridica |
|---|---|---|---|
| Valutazione in stelle (1–5); testo di recensione (facoltativo, max 500 caratteri); lingua dell’interfaccia; versione del motore; riepilogo anonimo della carriera conclusa (stagioni, titoli, picco, difficoltà, ruolo; senza nome del giocatore, identificativo di carriera o seme casuale); identificativo anonimo di dispositivo; data di invio e di eventuale modifica | Database Neon (progetto associato all’hosting Vercel dello stesso sito) e, in transito, funzioni sullo stesso dominio | Raccogliere i pareri di chi ha concluso una carriera, migliorare il gioco, mostrare in forma aggregata la media e il numero delle valutazioni (solo da 10 voti in su); consentire a [TITOLARE] di leggere i testi in privato e di nascondere eventuali messaggi inadatti dalla media | **DA VERIFICARE con il legale.** Ipotesi di lavoro: legittimo interesse (art. 6.1.f GDPR) per l’analisi dei pareri e la media aggregata, e/o consenso (art. 6.1.a) all’invio del parere. Non è ancora una scelta giuridica definitiva. |

Non si chiedono nome, email, telefono, indirizzo o account. Il form rifiuta questi campi se inviati. L’identificativo di dispositivo è un codice casuale salvato nel browser: serve solo a riconoscere un aggiornamento dello stesso parere, non a identificare una persona. Nel pannello privato si mostra al massimo un prefisso di quel codice, non il codice intero.

## Conservazione (da aggiungere alla sezione 6)

- Pareri inviati al server: finché restano utili a migliorare il gioco, o fino a una richiesta di cancellazione rivolta a [EMAIL CONTATTO] — **DA VERIFICARE durata massima e procedura di cancellazione**, perché l’identificativo è anonimo e il titolare potrebbe non collegare un parere a un richiedente senza ulteriori elementi.
- Recensioni nascoste dalla media restano nel database (contrassegnate come nascoste) finché non vengono cancellate — **DA VERIFICARE**.
- La media pubblica è calcolata solo sulle valutazioni non nascoste e viene aggiornata con una cache breve (ordine di alcuni minuti).

## Destinatari (da aggiungere alla sezione 7)

- Neon (tecnologia Postgres sul Marketplace Vercel, piano Free): conservazione dei pareri. Ruolo: **responsabile ex art. 28 — DA VERIFICARE**, insieme al contratto di trattamento e all’eventuale trasferimento extra SEE.
- Vercel Inc.: esecuzione delle funzioni sullo stesso dominio (`/api/feedback`, `/api/feedback/summary`, `/api/feedback/admin`) e hosting del sito. Stesso punto già presente per l’hosting — **DA VERIFICARE** se il trattamento Feedback è coperto dal contratto già in essere.

Nessun testo di recensione viene inviato a Google, alla pubblicità o ad altri visitatori.

## Diritti (nota da aggiungere alla sezione 8)

Per i pareri inviati al server, i diritti di accesso, rettifica e cancellazione si esercitano scrivendo a [EMAIL CONTATTO]. **DA VERIFICARE** come identificare il parere dell’interessato in assenza di account e di email nel form.

## Testo in-app (da usare solo quando l’invio sarà acceso)

Finché `FLAGS.feedbackSubmit` è spento, in pagina resta la frase già presente: il parere sta solo nel browser e non viene inviato a nessun server.

Quando l’invio verrà acceso, sostituirla con una frase del tipo (traduzioni da allineare e far verificare):

> Il tuo parere (stelle e, se la lasci, la recensione) viene inviato al titolare del gioco per migliorare PIVOT 23. I testi restano privati. La media delle stelle e il numero dei pareri possono essere mostrati a tutti i visitatori quando ci sono almeno 10 valutazioni. Informativa privacy: [link all’informativa aggiornata, da inserire].

Non pubblicare questa frase né il resto di questa bozza prima della verifica legale e dell’ok di Pello.
