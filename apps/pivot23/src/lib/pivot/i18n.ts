
import { useSyncExternalStore } from "react";

import { ES_CHROME } from "./i18n-es";
import { ZH_CHROME } from "./i18n-zh";

export type Lang = "it" | "en" | "es" | "zh";

/**
 * Languages offered on the home screen. Spanish and Simplified Chinese (zh-CN, mainland China)
 * were added on 2026-11-09 (owner request); their text is machine-free but NOT yet reviewed by
 * native speakers (docs/pivot23/i18n-es-zh/).
 */
export const DEMO_LANGS = ["it", "en", "es", "zh"] as const;

/** Native names for the language picker. They never change with the active language. */
export const LANG_NAMES: Record<Lang, string> = { it: "Italiano", en: "English", es: "Español", zh: "中文" };

/** BCP 47 tag for <html lang>, Intl and the language buttons. */
export const LANG_TAG: Record<Lang, string> = { it: "it", en: "en", es: "es", zh: "zh-CN" };

/** Number locale per language. */
export const NUMBER_LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-US", es: "es-ES", zh: "zh-CN" };

export function demoLang(stored: string | null | undefined): Lang {
  return stored === "en" || stored === "es" || stored === "zh" ? stored : "it";
}

/** Picks the text for `lang`; Spanish and Chinese fall back to English, never to Italian. */
export function byLang<T>(lang: Lang, texts: { it: T; en: T; es?: T; zh?: T }): T {
  if (lang === "it") return texts.it;
  if (lang === "en") return texts.en;
  return texts[lang] ?? texts.en;
}

const KEY = "pivot-lang";

const IT = {
    eyebrow: "Simulatore di carriera",
    lede: "Una vita. Un parquet. Il resto lo scrivi tu.",
    start: "Inizia",
    resume: "Riprendi la carriera",
    newLife: "Nuova vita",
    how: "Come si gioca",
    archive: "Archivio",
    lang: "Lingua",
    tabLog: "Storia",
    tabYear: "Anno",
    tabLeague: "Lega",
    tabLife: "Vita",
    seasonOn: "Stagione in corso",
    simSlow: "PIVOT 23 sta impiegando più tempo del previsto.",
    simCancel: "Annulla",
    end: "Fine corsa",
    mvp: "MVP",
    allStar: "All-Star",
    allNba: "All-NBA",
    fmvp: "Finals MVP",
    dpoy: "Defensive Player of the Year",
    roy: "Rookie of the Year",
    mip: "Most Improved Player",
    sixth: "Sixth Man of the Year",
    raceMvp: "Corsa all'MVP",
    raceMvpCap: "Punti, vittorie e PER. Servono almeno 65 partite (58 nelle carriere nate prima della 2.15) e la convocazione all'All-Star.",
    raceNba: "Corsa all'All-NBA",
    raceNbaCap: "Punti, PER e plus/minus. Il premio ha tre livelli: primo, secondo e terzo quintetto All-NBA.",
    raceMip: "Corsa al Most Improved Player",
    raceMipCap: "Conta il salto nei punti a partita rispetto alla stagione precedente. Chi è già una stella non può vincerlo.",
    yours: "I tuoi premi, quest'anno",
    yearAwards: "Premi di quest'anno",
    lifeAwards: "Premi personali",
    careerDone: "Carriera conclusa",
    hofIn: "Nella Hall",
    saveMiss: "Questa stagione non è stata scritta nel browser. Se ricarichi, torni all'ultimo salvataggio riuscito. Quello già scritto non viene cancellato.",
    statLegend: "PPG, RPG e APG: punti, rimbalzi e assist a partita.",
    advStats: "Statistiche avanzate",
    skip: "Salta",
    setupTitle: "Chi sei sul parquet",
    setupLede: "Nome, ruolo e numero di maglia. Poi scegli la difficoltà.",
    setupName: "Nome",
    setupRole: "Ruolo",
    setupFrom: "Provenienza",
    setupNumber: "Numero",
    setupHint: "Il numero sulla maglia. Da 0 a 99.",
    setupDiff: "Difficoltà",
    setupDraft: "Gioca il Draft",
    setupSim: "Simula la carriera",
    simulated: "simulata",
    years: "anni",
    peak: "picco",
    age: "Età",
    titles: "Titoli",
    guide1Title: "Una vita",
    guide1Body: "Costruisci il profilo in dieci round: in ognuno scegli una carta tra tre. Poi scegli la preparazione pre-draft: NCAA, accademia europea o G League. Il percorso non garantisce una lega di esordio.",
    guide2Title: "La chiamata",
    guide2Body: "Vedi solo il numero della scelta, dalla 1ª alla 60ª. La squadra ti sceglie per roster, città e progetto, non per la difficoltà che hai impostato.",
    guide3Title: "Gli inverni",
    guide3Body: "Ogni stagione lascia un segno. Ogni playoff va a modo suo. D'estate il mercato decide anche senza di te, e a giugno il titolo può ancora sfuggire.",
    guide4Title: "Il picco",
    guide4Body: "Il picco varia da carriera a carriera, spesso intorno ai 25-27 anni. Una carriera alla volta. Il salvataggio è locale in questo browser: riprendi dall'ultimo salvataggio riuscito, se i dati non vengono cancellati.",
    guideDone: "Ho capito",
    guideNext: "Avanti",
    seeEnd: "Rivedi il finale",
    nlTitleRunning: "Iniziare una nuova vita?",
    nlBodyRunning: "La carriera di {name} è ancora in corso ({seasons}). Se inizi una nuova vita, questa carriera viene cancellata da questo browser e non potrai riprenderla.",
    nlKeepArchive: "Le carriere già concluse nell'archivio restano dove sono.",
    nlTitleUnarchived: "Questa carriera non è nell'archivio",
    nlBodyUnarchived: "Il browser non ha salvato la carriera di {name} nell'archivio (memoria piena o non disponibile). Se inizi una nuova vita adesso, questa carriera si perde.",
    nlCancel: "Annulla, tengo la carriera",
    nlConfirm: "Cancella e inizia una nuova vita",
    nlRetryArchive: "Riprova a salvare nell'archivio",
    nlDeleteFailed: "Non è stato possibile cancellare la carriera dal browser. Niente è stato perso: riprova o ricarica la pagina.",
    nlRetryFailed: "L'archivio non è ancora scrivibile. La carriera resta aperta in questa scheda.",
    nlRetryOk: "Carriera salvata nell'archivio.",
    storageOff: "Questo browser non permette di salvare. La carriera resta solo finché questa scheda è aperta.",
    protectedTitle: "Salvataggio protetto",
    protectedChecking: "Controllo delle copie…",
    protectedWriter: "Chiudi le altre schede di PIVOT 23 e riprova. Serve un browser con Web Locks in contesto sicuro: HTTPS oppure localhost. HTTP su rete locale può restare bloccato anche con un browser aggiornato.",
    protectedData: "Una copia richiede una versione diversa del gioco oppure non è leggibile. La carriera è ferma: nessun salvataggio, ripristino o nuova vita viene eseguito.",
    protectedExportInfo: "Puoi esportare le copie senza modificarle. Ogni file esporta lo slot intero, incluso il wrapper di backup/crash, in UTF-16LE senza BOM: conserva anche surrogate isolate. Non è un normale JSON né un import universale; questa versione non lo importa.",
    protectedExport: "Esporta",
    protectedRetry: "Riprova",
    protectedExportError: "Esportazione non riuscita o copia cambiata. Le copie restano intatte.",
    loadCorrupt: "Abbiamo trovato un salvataggio danneggiato che non si può aprire.",
    loadFuture: "Abbiamo trovato un salvataggio creato da una versione più recente di PIVOT 23. Non si può aprire qui.",
    loadIncompatible: "Abbiamo trovato un salvataggio di una versione precedente che questa versione non sa convertire.",
    loadBackedUp: "Non è stato cancellato: una copia è conservata nel browser.",
    loadNotBackedUp: "Non è stato cancellato e il browser non ha spazio per una copia di riserva: resta dov'è e una nuova vita non lo sovrascrive finché non si libera spazio.",
    loadMigrated: "Il salvataggio è stato aggiornato al formato attuale. L'originale è conservato come copia.",
    otherTab: "Un'altra scheda ha salvato una carriera diversa. Vale l'ultimo salvataggio: se continui qui, questa scheda sovrascrive l'altra.",
    archiveEvicted: "L'archivio tiene {limit} carriere: per fare spazio è uscita la più vecchia, {name}.",
    archiveFullSoon: "L'archivio è pieno ({limit} carriere). Quando chiuderai questa carriera, uscirà la più vecchia: {name}.",
    archiveIntegrityFlag: "da verificare",
    archiveCardDropped: "La Career Card salvata di questa carriera è illeggibile e non viene mostrata. Il resto dei dati è conservato e una copia dell'archivio originale resta nel browser.",
    archiveCardMismatch: "La Career Card di questa carriera non corrisponde più alla sua impronta: potrebbe essere stata alterata o danneggiata. La mostriamo com'è, senza garantirla.",
    archiveRecordMismatch: "I dati di riepilogo di questa carriera non coincidono con la sua Career Card: potrebbero essere stati alterati o danneggiati. Fa fede la Career Card.",
    archiveCardUnverified: "Questa Career Card non ha un'impronta: non si può controllare se è stata alterata. La mostriamo com'è, senza garantirla. L'impronta è un controllo di integrità locale, non una prova di autenticità.",
    archiveUnreadable: "L'archivio delle carriere concluse non è leggibile e non viene mostrato. Non è stato cancellato: resta nel browser e una copia viene conservata prima di salvare la prossima carriera.",
    archiveDroppedOne: "Una carriera dell'archivio è illeggibile e non viene mostrata. I dati originali restano nel browser e una copia viene conservata prima del prossimo salvataggio.",
    archiveDropped: "{n} carriere dell'archivio sono illeggibili e non vengono mostrate. I dati originali restano nel browser e una copia viene conservata prima del prossimo salvataggio.",
    archiveUnsaved: "La carriera non è entrata nell'archivio del browser. Resta visibile in questa scheda; il salvataggio in corso non è stato cancellato.",
    archiveQuota: "L'archivio del browser è pieno. La carriera resta in questa scheda e il salvataggio già scritto non viene cancellato.",
    dismiss: "Chiudi avviso",
    chunkFailed: "Non è stato possibile caricare {what}. La carriera non è toccata.",
    chunkFailedFinal: "{what} non è disponibile adesso. Il resto della carriera funziona; riprova più tardi ricaricando la pagina.",
    chunkRetry: "Riprova",
    chartName: "il grafico",
    chartNameCap: "Il grafico",
    careerCardChunk: "la Career Card",
    chartLoading: "Caricamento grafico…",
    profileReady: "Profilo pronto",
    playerReady: "Il tuo giocatore è pronto",
    playerReadyLede: "{name} — {role}. I tratti sono scelti. Ora il percorso, poi la squadra.",
    startCareer: "Inizia la carriera",
    draftRound: "Round {n} di {total}",
    draftThree: "Tre carte. Ne scegli una.",
    ageYears: "{n} anni",
    lastSeason: "ultima stagione",
    contractYears: "{n} anni",
    contractYear: "1 anno",
    swipeHint: "Scorri tra Storia, Anno, Lega, Vita",
    showFullLog: "Mostra tutta la storia",
    leagueEuro: "Eurolega",
    awaitingDraft: "In attesa del Draft",
    freeAgent: "Svincolato",
    careerTabs: "Sezioni della carriera",
    finalChampion: "Finale · Campione",
    choiceMade: "Scelta: {x}",
    gameWon: "Partita vinta",
    gameLost: "Partita persa",
    seriesWon: "Serie vinta",
    seriesLost: "Serie persa",
    pathTitle: "Il percorso verso il professionismo",
    pathSub: "Come arrivi al grande salto. Poi arriva la chiamata, e la maglia.",
    pathNcaa: "College NCAA, Stati Uniti",
    pathNcaaDetail: "Fondamentali solidi. Arrivi a 21 anni.",
    pathEuro: "Accademia europea",
    pathEuroDetail: "Crescita paziente, più intelligenza cestistica.",
    pathGl: "Salto in G League",
    pathGlDetail: "Talento grezzo, minuti subito.",
    theCall: "La chiamata",
    pickN: "{n}ª scelta",
    overallN: "Overall {n}",
    enterGym: "Entra in palestra",
    bestOfSeven: "Serie al meglio delle sette",
    summerMarket: "Mercato estivo",
    offerExtension: "Rinnovo · ",
    offerRing: "Anello · ",
    offerMax: "Massimo · ",
    market: "Mercato",
    tradeRumors: "Voci di scambio",
    tradeAccept: "Accetti: {team}",
    tradeAcceptDetail: "{city} · il contratto ti segue.",
    tradeRefuse: "Rifiuti, resti a {team}",
    tradeRefuseDetail: "Fedeltà. Lo staff se lo ricorda.",
    tradeDone: "Scambio chiuso",
    tradeForced: "La dirigenza ha deciso senza chiederti il permesso.",
    tradeEnterLocker: "Entra nello spogliatoio nuovo",
    retireTitle: "L'ultimo inverno",
    retireSub: "Hai compiuto 35 anni. Puoi giocare anche a 36, o lasciare il parquet adesso.",
    retirePlay: "Gioca a 36 anni",
    retirePlayDetail: "Un'ultima stagione. Poi, basta.",
    retireNow: "Chiudi ora",
    retireNowDetail: "A testa alta, senza l'anno di troppo.",
    moveOn: "Si va avanti",
    moveOnSub: "La carta non ha un bivio. Il calendario, sì.",
    continue: "Continua",
    seasonN: "Stagione {n}",
    enterPlayoffs: "Entra nei playoff",
    nextSeason: "Prossima stagione",
    seasonEmpty: "Dopo la prima stagione qui trovi la scheda completa dell'anno.",
    outOfPlayoffs: "fuori",
    simStatsNote: "Statistiche simulate.",
    playoffPath: "Percorso playoff",
    statPoints: "PUNTI",
    statRebounds: "RIMBALZI",
    statAssists: "ASSIST",
    ovrCurve: "Curva overall",
    ovrCurveCap: "Di solito il picco arriva tra i 25 e i 27 anni. La linea piena è il tuo overall; quella tratteggiata è la traiettoria.",
    bySeason: "Stagione per stagione",
    noRows: "Ancora nessuna riga.",
    ageShort: "{n} anni",
    copyAgePhase: "In questa fase della carriera",
    copyOpponent: "un avversario",
    copyEveryAge: "La preparazione per ottobre conta a ogni età.",
    copyTradeProposal: "Proposta di scambio estivo: {team}. Una proposta non equivale a uno scambio concluso.",
    copyDevDecline: "Al termine dell'estate, l'overall è diminuito.",
    copyDevStable: "Al termine dell'estate, l'overall è invariato.",
    summerDev: "Sviluppo estivo",
    summerDevEmpty: "Dopo la prima stagione vedrai la crescita estiva.",
    seasonShort: "S.{n}",
    reviewLede: "Diario della carriera in corso. I tratti nascosti si scoprono a fine carriera. Per ora hai le sensazioni.",
    feelings: "Sensazioni",
    choices: "Scelte",
    noChoices: "Nessuna scelta ancora.",
    extraYearVoided: "Accettata, ma la stagione a 36 anni non risulta giocata.",
    milestonesH: "Traguardi",
    noMilestones: "Ancora niente da appendere.",
    visibleAttrs: "Attributi visibili",
    jerseysWorn: "Maglie indossate",
    points: "Punti",
    medal: "Medaglia",
    jerseyOne: "maglia",
    jerseyMany: "maglie",
    bestYear: "Miglior anno",
    winters: "Gli inverni",
    wholeCareer: "Tutta la carriera · {n} anni",
    traitsRevealed: "Tratti svelati",
    finalAttrs: "Attributi finali",
    anotherLife: "Un'altra vita",
    home: "Home",
    archiveEmpty: "Nessuna carriera salvata su questo dispositivo.",
    atAge: " a {n} anni",
    titleOne: "titolo",
    titleMany: "titoli",
    hofHall: "Nella Hall",
    hofBorder: "Candidato, non eletto",
    hofOut: "Fuori dalla Hall",
    draftLine: "Draft: {v}",
    teamsLine: "Squadre: {v}",
    noData: "dato non disponibile",
    seasonAwardsLine: "Premi stagionali: {v}",
    crashTitle: "Si è verificato un problema",
    crashBody: "Ricarica PIVOT 23 per riprovare. La carriera salvata nel browser resta disponibile.",
    namePlaceholder: "Es. Marco Ferrara",
    adReserved: "Riservato",
    instagramLabel: "PIVOT 23 su Instagram",
    socialSoon: "Presto",
    socialSoonGroup: "Altri social, presto",
    crashReload: "Ricarica PIVOT 23",
    crashSetAside: "Se il problema torna: apri la home e metti da parte la carriera",
    crashSetAsideDetail: "Una copia esatta resta salvata in questo browser.",
    crashSetAsideFailed: "Non è stato possibile metterla da parte in sicurezza: la carriera non è stata toccata.",
    idPace: "ritmo alto",
    idHalfCourt: "metà campo",
    idThreePoint: "tiro da tre",
    idIsolation: "isolamento",
    idBallMovement: "movimento di palla",
    idDefense: "difesa",
    idPhysical: "fisicità",
    idDevelopment: "crescita",
    idVeteran: "veterani",
    ambRebuild: "ricostruzione",
    ambDevelopment: "sviluppo",
    ambCompetitive: "playoff",
    ambContender: "corsa al titolo",
    ambChampionship: "favorita al titolo",
    sysDefense: "Subiscono {v} punti. La difesa è il mestiere della squadra.",
    sysPace: "Ritmo {v}. Qui la partita corre, e chi non tiene il passo esce.",
    sysThreePoint: "Il tiro da tre apre il campo. Chi non lo tira, lo subisce.",
    sysBallMovement: "Il pallone gira prima del tiro. L'ego, in questo spogliatoio, conta meno.",
    sysIsolation: "Uno crea, gli altri tengono. Il possesso ha un nome solo.",
    sysPhysical: "Si gioca di contatto. Il ferro e il corpo arrivano prima dello schema.",
    sysHalfCourt: "Si gioca a metà campo. Ogni possesso è un disegno, non una corsa.",
    sysDevelopment: "I minuti vanno ai giovani. Chi è già arrivato deve fare spazio.",
    sysVeteran: "Lo spogliatoio ha memoria. I minuti si guadagnano, non si chiedono.",
    systemOf: "Sistema {v}",
    statPF: "PF",
    statPS: "PS",
    statPace: "RITMO",
    statWL: "V-S",
    team: "Squadra",
    standingsLater: "La classifica compare dopo la prima stagione.",
    standingsLaterAlbo: "La classifica compare dopo la prima stagione. L'albo d'oro, intanto, è già aperto.",
    standingsGone: "La classifica completa di questa stagione non è più disponibile. Restano premi, leader e albo d'oro.",
    alboNba: "Albo d'oro NBA",
    alboEuro: "Albo d'oro Eurolega",
    alboCap: "Le squadre campioni, dal 2023-24. Se vinci l'anello, il tuo nome resta qui.",
    leagueCap: "{y}. Una faccia per squadra. Tocca una riga: il riassunto si apre sotto.",
    reigningChamp: "Campione in carica",
    yourRing: "Il tuo anello",
    yourTitle: "Il tuo titolo",
    confEast: "Est",
    confWest: "Ovest",
    leagueAwards: "Premi della lega",
    leaders: "Leader",
    voteTie: "Sul voto è un testa a testa.",
    voteYouAhead: "Sul voto sei davanti di {v}.",
    voteAhead: "Sul voto {name} è davanti di {v}.",
    royCap: "Solo il primo anno. Contano punti, rimbalzi, assist e le partite giocate.",
    playerCol: "Giocatore",
    royCols: "PT · RIM · ASS",
    dpoyCap: "Ogni stagione NBA. Contano soprattutto stoppate, palle rubate, defensive win shares e partite giocate.",
    guideStep: "Passo {n} di {total}",
    resumeTitle: "Si rientra in palestra",
    resumeSub: "Il gruppo è già in campo. Manca solo il tuo nome sul referto.",
    resumeGo: "Entra in campo",
    resumeGoDetail: "La stagione riprende da qui.",
    /* Career doors + sheets (2026-11-10). */
    pendingChoice: "Scelta in attesa",
    backToStory: "Torna",
    closeSheet: "Chiudi",
    seasonLatest: "Ultima",
    seasonLatestDone: "Ultima conclusa",
    seasonPrev: "Stagione precedente",
    seasonNext: "Stagione successiva",
    yearSheetTitle: "La tua stagione",
    lifeSheetTitle: "La tua carriera",
    yearContract: "Contratto",
    yearAge: "Età",
    yearRole: "Ruolo",
    leagueSheetNba: "La stagione NBA",
    leagueSheetEuro: "La stagione di Eurolega",
    seasonAwardsH: "Premi della stagione",
    recapYearChip: "Scheda in Anno",
    recapAwardsChip: "Premi in Lega",
    royPointer: "Sei {n}° · classifica completa in Lega",
    pendingBadge: "{n} scelta in attesa",
    newDot: "novità",
    trajNone: "Il picco non è ancora scritto.",
    trajNoneNote: "Serve almeno una stagione chiusa. Il potenziale non è un numero in scheda.",
    trajBest: "Miglior overall finora {n}{band}",
    trajEarly: "È presto. Il numero può ancora muoversi, in su o in giù.",
    trajForming: "La traiettoria prende forma. Non è un tetto.",
    trajClear: "Il miglior overall delle stagioni già giocate. Il futuro non è garantito.",
  /*@@IT@@*/
} as const;

export type Msg = keyof typeof IT;

const EN: Record<Msg, string> = {
    eyebrow: "Career simulator",
    lede: "One life. One floor. You write the rest.",
    start: "Start",
    resume: "Resume career",
    newLife: "New life",
    how: "How to play",
    archive: "Archive",
    lang: "Language",
    tabLog: "Story",
    tabYear: "Year",
    tabLeague: "League",
    tabLife: "Life",
    seasonOn: "Season underway",
    simSlow: "PIVOT 23 is taking longer than expected.",
    simCancel: "Cancel",
    end: "End of the road",
    mvp: "MVP",
    allStar: "All-Star",
    allNba: "All-NBA",
    fmvp: "Finals MVP",
    dpoy: "Defensive Player of the Year",
    roy: "Rookie of the Year",
    mip: "Most Improved Player",
    sixth: "Sixth Man of the Year",
    raceMvp: "MVP race",
    raceMvpCap: "Points, wins and PER. You need at least 65 games (58 in careers started before 2.15) and an All-Star selection.",
    raceNba: "All-NBA race",
    raceNbaCap: "Points, PER and plus-minus. There are three tiers: All-NBA First, Second and Third Team.",
    raceMip: "Most Improved Player race",
    raceMipCap: "Based on the jump in points per game from last season. Players who are already stars aren't eligible.",
    yours: "Your awards, this year",
    yearAwards: "This year's awards",
    lifeAwards: "Personal awards",
    careerDone: "Career complete",
    hofIn: "Hall of Fame",
    saveMiss: "This season was not written in the browser. A reload returns to the last save that succeeded. That save is not deleted.",
    statLegend: "PPG, RPG and APG: points, rebounds and assists per game.",
    advStats: "Advanced stats",
    skip: "Skip",
    setupTitle: "Create your player",
    setupLede: "Name, position and jersey number. Then pick a difficulty.",
    setupName: "Name",
    setupRole: "Position",
    setupFrom: "From",
    setupNumber: "Number",
    setupHint: "The number on the jersey. From 0 to 99.",
    setupDiff: "Difficulty",
    setupDraft: "Enter the Draft",
    setupSim: "Simulate the career",
    simulated: "simulated",
    years: "years",
    peak: "peak",
    age: "Age",
    titles: "Titles",
    guide1Title: "A life",
    guide1Body: "Build your profile over ten rounds, and in each one you pick one of the three cards. Then choose your pre-draft preparation: NCAA, European academy or G League. The path does not guarantee a starting league after the NBA Draft.",
    guide2Title: "The call",
    guide2Body: "You only see your pick number, from 1st to 60th. A team drafts you for roster fit, city and long-term plan, not for the difficulty you picked.",
    guide3Title: "The winters",
    guide3Body: "Every season leaves a mark. Every playoff run plays out differently. In summer the market moves with or without you, and in June the title can still slip away.",
    guide4Title: "The peak",
    guide4Body: "The peak varies by career, often around 25–27. One career at a time. Saves are local to this browser: you can resume the last successful save if its data has not been cleared.",
    guideDone: "Got it",
    guideNext: "Next",
    seeEnd: "See the ending",
    nlTitleRunning: "Start a new career?",
    nlBodyRunning: "{name}'s career is still in progress ({seasons}). If you start a new career, this one is deleted from this browser and cannot be resumed.",
    nlKeepArchive: "Finished careers in the archive stay where they are.",
    nlTitleUnarchived: "This career is not in the archive",
    nlBodyUnarchived: "The browser did not save {name}'s career to the archive (storage full or unavailable). If you start a new career now, this career is lost.",
    nlCancel: "Cancel, keep this career",
    nlConfirm: "Delete and start a new career",
    nlRetryArchive: "Try saving to the archive again",
    nlDeleteFailed: "The career could not be deleted from the browser. Nothing was lost: try again or reload the page.",
    nlRetryFailed: "The archive still cannot be written. The career stays open in this tab.",
    nlRetryOk: "Career saved to the archive.",
    storageOff: "This browser does not allow saving. The career only lasts while this tab is open.",
    protectedTitle: "Save protected",
    protectedChecking: "Checking saved copies…",
    protectedWriter: "Close other PIVOT 23 tabs and retry. Web Locks and a secure context (HTTPS or localhost) are required. Plain HTTP on a LAN can remain blocked even with an updated browser.",
    protectedData: "A copy needs another game version or cannot be read. Play, autosave and reset are paused.",
    protectedExportInfo: "Each export contains the whole slot, including its backup/crash wrapper, as lossless UTF-16LE without BOM, including lone surrogates. This is not ordinary JSON or a universal import format; this version cannot import it.",
    protectedExport: "Export",
    protectedRetry: "Retry",
    protectedExportError: "Export failed or copy changed. Stored copies remain untouched.",
    loadCorrupt: "We found a damaged save that cannot be opened.",
    loadFuture: "We found a save made by a newer version of PIVOT 23. It cannot be opened here.",
    loadIncompatible: "We found a save from an older version that this version cannot convert.",
    loadBackedUp: "It was not deleted: a copy is kept in the browser.",
    loadNotBackedUp: "It was not deleted and the browser has no room for a backup copy: it stays where it is, and a new career does not overwrite it until space is freed.",
    loadMigrated: "The save was updated to the current format. The original is kept as a copy.",
    otherTab: "Another tab saved a different career. The latest save wins: if you continue here, this tab overwrites the other one.",
    archiveEvicted: "The archive keeps {limit} careers: the oldest, {name}, was removed to make room.",
    archiveFullSoon: "The archive is full ({limit} careers). When this career ends, the oldest one leaves: {name}.",
    archiveIntegrityFlag: "check",
    archiveCardDropped: "This career's saved Career Card is unreadable and is not shown. The rest of the data is kept, and a copy of the original archive stays in the browser.",
    archiveCardMismatch: "This career's Career Card no longer matches its fingerprint: it may have been altered or damaged. It is shown as stored, without a guarantee.",
    archiveRecordMismatch: "This career's summary does not match its Career Card: it may have been altered or damaged. The Career Card is the reference.",
    archiveCardUnverified: "This Career Card has no fingerprint, so there is no way to check whether it was altered. It is shown as stored, without a guarantee. The fingerprint is a local integrity check, not a proof of authenticity.",
    archiveUnreadable: "The archive of finished careers cannot be read and is not shown. It was not deleted: it stays in the browser, and a copy is kept before the next career is saved.",
    archiveDroppedOne: "One archived career cannot be read and is not shown. The original data stays in the browser, and a copy is kept before the next save.",
    archiveDropped: "{n} archived careers cannot be read and are not shown. The original data stays in the browser, and a copy is kept before the next save.",
    archiveUnsaved: "The career did not reach the browser archive. It stays visible in this tab; the live save was not deleted.",
    archiveQuota: "The browser archive is full. This career stays in the tab, and the save already written is not deleted.",
    dismiss: "Dismiss notice",
    chunkFailed: "{what} could not be loaded. Your career is not affected.",
    chunkFailedFinal: "{what} is not available right now. The rest of the career works; try again later by reloading the page.",
    chunkRetry: "Try again",
    chartName: "the chart",
    chartNameCap: "The chart",
    careerCardChunk: "the Career Card",
    chartLoading: "Loading chart…",
    profileReady: "Profile ready",
    playerReady: "Your player is ready",
    playerReadyLede: "{name} — {role}. Your traits are set. Now the path, then the team.",
    startCareer: "Start the career",
    draftRound: "Round {n} of {total}",
    draftThree: "Three cards. You keep one.",
    ageYears: "{n} years old",
    lastSeason: "last season",
    contractYears: "{n} years",
    contractYear: "1 year",
    swipeHint: "Swipe between Story, Year, League, Life",
    showFullLog: "Show the whole story",
    leagueEuro: "EuroLeague",
    awaitingDraft: "Awaiting the Draft",
    freeAgent: "Free agent",
    careerTabs: "Career sections",
    finalChampion: "Final · Champion",
    choiceMade: "Choice: {x}",
    gameWon: "Game won",
    gameLost: "Game lost",
    seriesWon: "Series won",
    seriesLost: "Series lost",
    pathTitle: "The road to the pros",
    pathSub: "How you reach the big jump. Then comes the call, and the jersey.",
    pathNcaa: "NCAA college, United States",
    pathNcaaDetail: "Solid fundamentals. You arrive at 21.",
    pathEuro: "European academy",
    pathEuroDetail: "Patient growth, more basketball IQ.",
    pathGl: "Straight to the G League",
    pathGlDetail: "Raw talent, minutes right away.",
    theCall: "The call",
    pickN: "Pick {n}",
    overallN: "Overall {n}",
    enterGym: "Go to the gym",
    bestOfSeven: "Best-of-seven series",
    summerMarket: "Summer market",
    offerExtension: "Extension · ",
    offerRing: "Ring chase · ",
    offerMax: "Max deal · ",
    market: "Market",
    tradeRumors: "Trade rumors",
    tradeAccept: "Accept: {team}",
    tradeAcceptDetail: "{city} · your contract moves with you.",
    tradeRefuse: "Decline, stay with {team}",
    tradeRefuseDetail: "Loyalty. The staff will remember.",
    tradeDone: "Trade done",
    tradeForced: "The front office decided without asking you.",
    tradeEnterLocker: "Walk into the new locker room",
    retireTitle: "The last winter",
    retireSub: "You've turned 35. You can play one more season at 36, or walk away now.",
    retirePlay: "Play at 36",
    retirePlayDetail: "One last season. Then that's it.",
    retireNow: "Retire now",
    retireNowDetail: "Head held high, before one season too many.",
    moveOn: "Moving on",
    moveOnSub: "This card has no fork. The calendar does.",
    continue: "Continue",
    seasonN: "Season {n}",
    enterPlayoffs: "Go to the playoffs",
    nextSeason: "Next season",
    seasonEmpty: "After the first season, the full season sheet appears here.",
    outOfPlayoffs: "out",
    simStatsNote: "Simulated statistics.",
    playoffPath: "Playoff run",
    statPoints: "POINTS",
    statRebounds: "REBOUNDS",
    statAssists: "ASSISTS",
    ovrCurve: "Overall curve",
    ovrCurveCap: "Peak usually between 25 and 27. The solid line is your overall; the dashed line is the trajectory.",
    bySeason: "Season by season",
    noRows: "No seasons yet.",
    ageShort: "{n}y",
    copyAgePhase: "At this stage of your career",
    copyOpponent: "an opponent",
    copyEveryAge: "Preparation for October matters at every age.",
    copyTradeProposal: "Summer trade proposal: {team}. A proposal is not a completed trade.",
    copyDevDecline: "At summer's end, overall has decreased.",
    copyDevStable: "At summer's end, overall is unchanged.",
    summerDev: "Summer development",
    summerDevEmpty: "Summer growth appears after the first season.",
    seasonShort: "S{n}",
    reviewLede: "Journal of the career in progress. Hidden traits are revealed at the end of your career. For now, you have the feelings.",
    feelings: "Feelings",
    choices: "Choices",
    noChoices: "No choices yet.",
    extraYearVoided: "Accepted, but the age-36 season was never played.",
    milestonesH: "Milestones",
    noMilestones: "Nothing to hang on the wall yet.",
    visibleAttrs: "Visible attributes",
    jerseysWorn: "Jerseys worn",
    points: "Points",
    medal: "Medal",
    jerseyOne: "jersey",
    jerseyMany: "jerseys",
    bestYear: "Best year",
    winters: "The winters",
    wholeCareer: "Whole career · {n} years",
    traitsRevealed: "Traits revealed",
    finalAttrs: "Final attributes",
    anotherLife: "Another life",
    home: "Home",
    archiveEmpty: "No careers saved on this device.",
    atAge: " at {n}",
    titleOne: "title",
    titleMany: "titles",
    hofHall: "In the Hall",
    hofBorder: "Candidate, not elected",
    hofOut: "Outside the Hall",
    draftLine: "Draft: {v}",
    teamsLine: "Teams: {v}",
    noData: "not available",
    seasonAwardsLine: "Season awards: {v}",
    crashTitle: "Something went wrong",
    crashBody: "Reload PIVOT 23 to try again. The career saved in the browser is still available.",
    namePlaceholder: "e.g. Marco Ferrara",
    adReserved: "Reserved",
    instagramLabel: "PIVOT 23 on Instagram",
    socialSoon: "Soon",
    socialSoonGroup: "More socials, soon",
    crashReload: "Reload PIVOT 23",
    crashSetAside: "If it keeps happening: go to the home screen and set the career aside",
    crashSetAsideDetail: "An exact copy stays saved in this browser.",
    crashSetAsideFailed: "It could not be set aside safely: the career was not touched.",
    idPace: "high pace",
    idHalfCourt: "half court",
    idThreePoint: "three-point shooting",
    idIsolation: "isolation",
    idBallMovement: "ball movement",
    idDefense: "defense",
    idPhysical: "physicality",
    idDevelopment: "development",
    idVeteran: "veterans",
    ambRebuild: "rebuild",
    ambDevelopment: "development",
    ambCompetitive: "playoffs",
    ambContender: "contender",
    ambChampionship: "title",
    sysDefense: "They allow {v} points. Defense is this team's identity.",
    sysPace: "Pace {v}. The game runs here, and whoever can't keep up sits.",
    sysThreePoint: "The three-point shot spaces the floor. If you can't shoot it, you get beaten by it.",
    sysBallMovement: "The ball moves before the shot. In this locker room, ego counts for less.",
    sysIsolation: "One creates, the others hold. Every possession has a single name.",
    sysPhysical: "It's a contact game. The rim and the body come before the play.",
    sysHalfCourt: "A half-court game. Every possession is a set, not a race.",
    sysDevelopment: "Minutes go to the young. Whoever has already made it must make room.",
    sysVeteran: "The locker room remembers. Minutes are earned, not requested.",
    systemOf: "System: {v}",
    statPF: "PTS",
    statPS: "OPP",
    statPace: "PACE",
    statWL: "W-L",
    team: "Team",
    standingsLater: "Standings appear after the first season.",
    standingsLaterAlbo: "Standings appear after the first season. The list of champions is already here.",
    standingsGone: "The full standings for this season are no longer available. Awards, leaders and champions remain.",
    alboNba: "NBA champions",
    alboEuro: "EuroLeague champions",
    alboCap: "Champions since 2023-24. If you win a ring, your name stays here.",
    leagueCap: "{y}. One face per team. Tap a row: the summary opens below.",
    reigningChamp: "Reigning champion",
    yourRing: "Your ring",
    yourTitle: "Your title",
    confEast: "East",
    confWest: "West",
    leagueAwards: "League awards",
    leaders: "Leaders",
    voteTie: "The vote is neck and neck.",
    voteYouAhead: "You lead the vote by {v}.",
    voteAhead: "{name} leads the vote by {v}.",
    royCap: "First year only. Points, rebounds, assists and games played count.",
    playerCol: "Player",
    royCols: "PTS · REB · AST",
    dpoyCap: "Every NBA season. Mainly blocks, steals, defensive win shares and games played.",
    guideStep: "Step {n} of {total}",
    resumeTitle: "Back in the gym",
    resumeSub: "The team is already on the floor. Only your name is missing from the scoresheet.",
    resumeGo: "Take the floor",
    resumeGoDetail: "The season picks up from here.",
    /* Career doors + sheets (2026-11-10). */
    pendingChoice: "Choice pending",
    backToStory: "Back",
    closeSheet: "Close",
    seasonLatest: "Latest",
    seasonLatestDone: "Latest completed",
    seasonPrev: "Previous season",
    seasonNext: "Next season",
    yearSheetTitle: "Your season",
    lifeSheetTitle: "Your career",
    yearContract: "Contract",
    yearAge: "Age",
    yearRole: "Position",
    leagueSheetNba: "The NBA season",
    leagueSheetEuro: "The EuroLeague season",
    seasonAwardsH: "Season awards",
    recapYearChip: "Season card in Year",
    recapAwardsChip: "Awards in League",
    royPointer: "You're #{n} · full race in League",
    pendingBadge: "{n} choice pending",
    newDot: "new",
    trajNone: "Your peak is not written yet.",
    trajNoneNote: "It takes at least one finished season. Potential is not a number on the card.",
    trajBest: "Best overall so far {n}{band}",
    trajEarly: "It's early. The number can still move, up or down.",
    trajForming: "The trajectory is taking shape. This is not a ceiling.",
    trajClear: "The best overall of the seasons already played. Nothing about the future is promised.",
  /*@@EN@@*/
};

/** Spanish is not offered in the demo (D-014). Missing keys fall back to Italian; see spanishGaps(). */
const ES: Partial<Record<Msg, string>> = ES_CHROME;
const ZH: Partial<Record<Msg, string>> = ZH_CHROME;
const DICT: Record<Lang, Partial<Record<Msg, string>>> = { it: IT, en: EN, es: ES, zh: ZH };

let current: Lang = "it";
const listeners = new Set<() => void>();

function readStored(): Lang {
  if (typeof window === "undefined") return "it";
  try {
    return demoLang(window.localStorage.getItem(KEY));
  } catch {
    /* lingua di cortesia */
  }
  return "it";
}

const DOC_TITLE: Partial<Record<Lang, string>> = {
  it: "PIVOT 23 — La tua carriera cestistica",
  en: "PIVOT 23 — Your basketball career",
  es: "PIVOT 23 — Tu carrera en el baloncesto",
  zh: "PIVOT 23 — 你的篮球生涯",
};

/** <html lang> and the tab title follow the reader; index.html ships the Italian defaults. */
function syncDocument() {
  if (typeof document === "undefined") return;
  document.documentElement.lang = LANG_TAG[current];
  const title = DOC_TITLE[current];
  if (title) document.title = title;
}

/*
 * A language can ship part of its text as a lazy chunk (the English narrative catalog). The
 * switch waits for it, so the screen never shows a half-translated frame; if the chunk fails,
 * the switch still happens and stored text falls back to the canonical Italian.
 */
const loaders = new Map<Lang, () => Promise<unknown>>();
const loaded = new Set<Lang>();
let switchSeq = 0;

export function registerLangLoader(lang: Lang, load: () => Promise<unknown>) {
  loaders.set(lang, load);
}

function whenReady(lang: Lang): Promise<void> | null {
  const load = loaders.get(lang);
  if (!load || loaded.has(lang)) return null;
  const done = () => void loaded.add(lang);
  return load().then(done, done);
}

function apply(lang: Lang, seq: number, notify: boolean) {
  if (seq !== switchSeq) return; // a later choice wins
  current = lang;
  syncDocument();
  if (notify) listeners.forEach((fn) => fn());
}

export function initLang() {
  const lang = readStored();
  const seq = ++switchSeq;
  const ready = whenReady(lang);
  if (ready) void ready.then(() => apply(lang, seq, true));
  else apply(lang, seq, false);
}

export function setLang(next: Lang) {
  const lang = demoLang(next);
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    /* resta in memoria */
  }
  const seq = ++switchSeq;
  const ready = whenReady(lang);
  if (ready) void ready.then(() => apply(lang, seq, true));
  else apply(lang, seq, true);
}

export function getLang(): Lang {
  return current;
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getLang,
    () => "it" as Lang,
  );
}

export function t(key: Msg, lang: Lang = current): string {
  const own = DICT[lang]?.[key];
  if (typeof own === "string" && own.trim()) return own;
  // Spanish and Chinese fall back to English (complete), Italian/English keep their own text.
  return lang === "it" ? IT[key] : EN[key] ?? IT[key];
}

/** t() with {placeholders}: tf("archiveEvicted", { name: "Rossi" }). */
export function tf(key: Msg, vars: Record<string, string | number>, lang: Lang = current): string {
  return t(key, lang).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

const OFFICIAL_AWARD: Record<string, string> = {
  "Rookie of the Year": "Rookie of the Year",
  ROY: "Rookie of the Year",
  DPOY: "Defensive Player of the Year",
  FMVP: "Finals MVP",
  "Finals MVP": "Finals MVP",
  MIP: "Most Improved Player",
  "Most Improved Player": "Most Improved Player",
  "6MOY": "Sixth Man of the Year",
  "Sixth Man": "Sixth Man of the Year",
  "All-NBA First Team": "All-NBA First Team",
  "All-NBA Second Team": "All-NBA Second Team",
  "All-NBA Third Team": "All-NBA Third Team",
  "NBA Champion": "NBA Champion",
  "EuroLeague Champion": "EuroLeague Champion",
  MVP: "MVP",
  "All-Star": "All-Star",
};

export function awardLabel(title: string, _lang: Lang = current): string {
  return OFFICIAL_AWARD[title] ?? title;
}

/**
 * Chinese display names for the awards (descriptive terms used by Chinese basketball media,
 * not licensed names). Display only: awardLabel() stays language-free because the engine
 * stores its output (data.ts).
 */
const AWARD_ZH: Record<string, string> = {
  "Rookie of the Year": "年度最佳新秀",
  "Defensive Player of the Year": "年度最佳防守球员",
  "Finals MVP": "总决赛MVP",
  "Most Improved Player": "年度进步最快球员",
  "Sixth Man of the Year": "年度最佳第六人",
  "All-NBA First Team": "NBA最佳阵容一阵",
  "All-NBA Second Team": "NBA最佳阵容二阵",
  "All-NBA Third Team": "NBA最佳阵容三阵",
  "NBA Champion": "NBA总冠军",
  "EuroLeague Champion": "欧洲篮球联赛冠军",
  MVP: "常规赛MVP",
  "All-Star": "全明星",
};

/** Award name for the screen. Same as awardLabel() except in Chinese. */
export function awardDisplay(title: string, lang: Lang = current): string {
  const official = awardLabel(title, lang);
  return lang === "zh" ? AWARD_ZH[official] ?? official : official;
}

/** Every chrome key, in dictionary order. Used by the coverage tests. */
export function msgKeys(): Msg[] {
  return Object.keys(IT) as Msg[];
}

/** Missing or empty keys in the demo languages (Italian and English). Must be empty. */
export function chromeGaps(langs: readonly Lang[] = DEMO_LANGS): string[] {
  const keys = Object.keys(IT) as Msg[];
  const gaps: string[] = [];
  for (const lang of langs) {
    for (const key of keys) {
      const value = DICT[lang][key];
      if (typeof value !== "string" || value.trim().length === 0) gaps.push(`${lang}.${key}`);
    }
  }
  return gaps;
}

/**
 * Italian/English chrome pairs. Some chrome strings are stored inside saved story entries
 * (pending scenes, log titles); the narrative layer uses these pairs to re-render them.
 */
export function chromePairs(): [it: string, en: string][] {
  return (Object.keys(IT) as Msg[]).map((k) => [IT[k], EN[k]] as [string, string]).filter(([it, en]) => it && en && it !== en);
}

/** Italian/target chrome pairs for Spanish or Chinese (target falls back to English). */
export function chromePairsFor(lang: "es" | "zh"): [it: string, out: string][] {
  return (Object.keys(IT) as Msg[]).map((k) => [IT[k], t(k, lang)] as [string, string]).filter(([it, out]) => it && out && it !== out);
}

/** Chrome keys with no own text in `lang` (they render the English fallback). */
export function chromeFallbacks(lang: Lang): Msg[] {
  return (Object.keys(IT) as Msg[]).filter((k) => !(typeof DICT[lang]?.[k] === "string" && DICT[lang][k]!.trim()));
}

/** Spanish keys still missing: the size of the Spanish phase for the interface chrome. */
export function spanishGaps(): Msg[] {
  return chromeFallbacks("es");
}

const DIFF_FACE = {
  it: {
    esordio: { label: "Esordio", tag: "Facile", desc: "Crescita generosa, infortuni rari, playoff più aperti. Per imparare il mestiere." },
    pro: { label: "Pro", tag: "Normale", desc: "Il bilancio della lega. Niente sconti, niente ostacoli extra." },
    allstar: { label: "All-Star", tag: "Difficile", desc: "Crescita lenta, roster ostili. I premi si guadagnano sul serio." },
    leggenda: { label: "Leggenda", tag: "Estremo", desc: "Infortuni, playoff da guerra. Solo i fenomeni restano in piedi." },
  },
  en: {
    esordio: { label: "Debut", tag: "Easy", desc: "Generous growth, rare injuries, more open playoffs. Made for learning the game." },
    pro: { label: "Pro", tag: "Normal", desc: "The league's own balance. No discounts and no extra obstacles." },
    allstar: { label: "All-Star", tag: "Hard", desc: "Slow growth, hostile rosters. Awards have to be earned." },
    leggenda: { label: "Legend", tag: "Extreme", desc: "Injuries pile up and the playoffs are a war. Only the special ones survive." },
  },
  es: {
    esordio: { label: "Debut", tag: "Fácil", desc: "Crecimiento generoso, lesiones poco frecuentes, playoffs más abiertos. Para aprender el juego." },
    pro: { label: "Pro", tag: "Normal", desc: "El equilibrio propio de la liga. Sin descuentos ni obstáculos de más." },
    allstar: { label: "All-Star", tag: "Difícil", desc: "Crecimiento lento, plantillas hostiles. Los premios hay que ganárselos." },
    leggenda: { label: "Leyenda", tag: "Extremo", desc: "Lesiones a menudo y unos playoffs que son una guerra. Solo los fenómenos siguen en pie." },
  },
  zh: {
    esordio: { label: "新秀", tag: "简单", desc: "成长更快，伤病少见，季后赛更开放。适合熟悉玩法。" },
    pro: { label: "职业", tag: "普通", desc: "联盟本来的平衡。没有优惠，也没有额外的阻碍。" },
    allstar: { label: "全明星", tag: "困难", desc: "成长缓慢，阵容不利。奖项必须靠实力赢得。" },
    leggenda: { label: "传奇", tag: "极难", desc: "伤病频繁，季后赛如同战争。只有真正的天才才能站到最后。" },
  },
} as const;

export type DifficultyFaceId = keyof (typeof DIFF_FACE)["it"];

export function difficultyFace(id: string, lang: Lang = current) {
  const table = DIFF_FACE[lang] ?? DIFF_FACE.en;
  if (id in table) return table[id as DifficultyFaceId];
  return table.pro;
}
