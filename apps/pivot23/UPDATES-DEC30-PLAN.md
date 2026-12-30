# Pivot 23 — Piano aggiornamenti prioritari (30 dicembre 2026)

## Obiettivo
Portare a termine le richieste dell'owner in modo incrementale, stabile e misurabile.

## Priorità immediate (Fase 1)

### 1. Banner Balun Speed (prioritario per raccolta dati)
- Posizione: sidebar destra su desktop.
- Contenuto: banner rotanti (varie colorway Speedy 01 + prodotti Balun).
- Link: https://balun.com con UTM tracking (`?utm_source=pivot23&utm_medium=banner&utm_campaign=expo2026`).
- Tracking: eventi click/impressioni (Vercel Analytics o custom event).
- Stile: integrato nella palette rosso Torino, non invasivo.

### 2. Testi e localizzazione
- Review nativa di tutte le lingue (IT fonte, EN, ES, ZH).
- Correzione grammatica, sintassi, coerenza tono.
- File principale: `src/lib/pivot/i18n.ts` + `i18n-es.ts` + `i18n-zh.ts`.

### 3. Nazionalità e font numero
- Espandere lista nazionalità selezionabili.
- Font del numero maglia = stesso font del "23" del logo (CSS class condivisa).

### 4. Sistema stelle + feedback
- Utenti vedono solo media stelle dopo almeno una carriera completata.
- Feedback testuale solo interno (export o dashboard admin).

## Fase 2
- Proceduralità storie più ricca per difficoltà/nazionalità/ruolo.
- Career Cards più uniche + effetti mirati (particelle, motion blur leggero).

## Fase 3
- Analytics strutturati + report per Expo Lubiana (20 febbraio).
- Materiali competitivi per nomination specializzate.

## Note
- Branch: `grok/pivot23-updates-dec30`
- Concept visivi approvati come direzione.
- Nessuna modifica al motore core in questa fase.
