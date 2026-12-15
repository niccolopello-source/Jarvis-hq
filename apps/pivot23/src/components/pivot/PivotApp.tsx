import { registerLiveFlush, livePersistenceAllowed, canPersistEngineVersion } from "@/lib/pivot/live-protection";

import { Component, memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { LeaguePanel, PersonalAwards, TeamDossier } from "@/components/pivot/LeaguePanel";
import { CourtMark, FlagMark, TeamCrest, TeamMark } from "@/components/pivot/TeamMark";
import { CAREER_NAME_MAX, careerName, chipsFromFx, chipsFromSnapshot, consequenceSchedule, endSentence, formatCareerTotal, getSeasonDisplayLabel, tidyText, isGenuineFinalsRound, isHighStakesPresentation, NBA_FINALS_LABEL, seasonCountLabel, ageSpanLabel } from "@/components/pivot/presentation";
import { MiniGuide } from "@/components/pivot/Guide";
import { InstagramLink } from "@/components/pivot/InstagramLink";
import { SoonSocials } from "@/components/pivot/SoonSocials";
import { SideRail, adBreakAtSeasonEnd } from "@/ads";
import { DIFFICULTIES, diffOf } from "@/lib/pivot/difficulty";
import { pathFeel, playoffNerves, draftWho, summerFeel, noAwardLine, doorLine, faDeskLine } from "@/lib/pivot/feel";
import {
  ATTR_LABELS,
  COACH_NAMES,
  HIDDEN_LABELS,
  NATIONALITIES,
  RIVAL_NAMES,
  ROLES,
} from "@/lib/pivot/data";
import {
  acceptForcedPreseasonTrade,
  acceptForcedSummerTrade,
  acceptOffer,
  acceptTrade,
  allDraftRounds,
  applyAutoOffseason,
  applyDraftCard,
  applyFx,
  ARCHIVE_LIMIT,
  archiveIssues,
  lastArchiveLoad,
  archiveStateOf,
  beginPlayoffs,
  buildFaOffers,
  buildTradeOffer,
  displayOverall,
  fillTemplate,
  finishDraft,
  freshPlayer,
  hiddenHints,
  idealCurveSeries,
  isArchivePersisted,
  isContractYear,
  lastArchiveEvicted,
  lastArchiveWrite,
  loadArchive,
  offseasonStep,
  pick,


  pickPlayoffOpponent,
  pickStoryEvent,
  applyChoiceFx,
  settleCareerMemory,
  eventAfterMarket,
  openCareerSim,
  advanceCareerSim,
  playoffChoicesFor,
  playoffRounds,
  qualifiesPlayoffs,
  refreshOverall,
  refuseTrade,
  recordRetirementChoice,
  resolvePlayoffRound,
  revealDraftLanding,
  saveArchive,
  scaledDraftCard,
  scriptedSeasonEvent,
  scriptedSeasonSlot,
  shouldForceTrade,
  shouldOfferTrade,
  simulateRegularSeason,
  startOverallOf,
  startProPath,
  storyEventById,
  eventRebuildOf,
  type EventRebuild,
  tickContract,
  toArchive,
  verdictOf,
  withPlayer,
} from "@/lib/pivot/engine";
import { initLang, registerLangLoader, setLang, t, tf, useLang, awardDisplay, DEMO_LANGS, LANG_NAMES, LANG_TAG, difficultyFace } from "@/lib/pivot/i18n";
import { choiceShowsVoidedExtraYear } from "@/lib/pivot/career-coherence";
import { newLifeAsk, type NewLifeAsk } from "@/lib/pivot/new-life";
import { ModalDialog } from "@/components/pivot/Dialog";
import { LazyChunk } from "@/components/pivot/ChunkBoundary";
import { attrLabel, chipLabel, seedLabel, hiddenLabel, nationLabel, playoffResultLabel, roleLabel, roundLabel, seasonsPlayedLabel, seedConfLabel, countWord } from "@/lib/pivot/labels";
import { clubLine, contractLine } from "@/lib/pivot/copy-display";
import { fmtDec, legacyAwardLabel } from "@/lib/pivot/legacy-i18n";
import { contextualText, developmentText, archivedRival } from "@/lib/pivot/copy-context";
import { loadNarrativeEn, loadNarrativeEs, loadNarrativeZh, nx } from "@/lib/pivot/narrative";
import { withLegacyFacts } from "@/lib/pivot/legacy-report";

const loadCareerChart = () => import("@/components/pivot/CareerChart");
const loadLegacy = () => import("@/components/pivot/legacy/LegacyExperience");
const pickLegacy = (m: typeof import("@/components/pivot/legacy/LegacyExperience")) => m.LegacyExperience;
const pickCareerChart = (m: typeof import("@/components/pivot/CareerChart")) => m.CareerChart;
import { HOLD_FINALS_MS, HOLD_MARKET_MS, HOLD_RECAP_MS, HOLD_TITLE_MS } from "@/lib/pivot/config";
import { EURO_TEAMS, NBA_TEAMS } from "@/lib/pivot/teams";

// English story text arrives as a lazy chunk; switching to EN waits for it (see setLang).
registerLangLoader("en", loadNarrativeEn);
registerLangLoader("es", loadNarrativeEs);
registerLangLoader("zh", loadNarrativeZh);

function SaveGlyph() {
  return (
    <svg className="save-glyph" width="18" height="18" viewBox="0 0 80 80" aria-hidden>
      <circle cx="40" cy="40" r="26" fill="none" stroke="currentColor" strokeWidth="6" opacity="0.28" />
      <path className="save-glyph-arc" d="M40 14 A26 26 0 0 1 66 40" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

function clubByName(name: string) {
  return NBA_TEAMS.find((t) => t.name === name) ?? EURO_TEAMS.find((t) => t.name === name);
}
import { advancedOf } from "@/lib/pivot/peak";
import { displayedPeak, trajectoryOf } from "@/lib/pivot/peak-display";
import { defensiveMarks } from "@/lib/pivot/awards-helpers";
import { CrashFallback } from "./CrashFallback";
import { signalBootAttention } from "@/boot-signal";
import { SoundToggle } from "@/intro-sound/SoundToggle";
import { clearLive, hasLiveSave, lastLoadReport, loadLive, loadSwipe, logSeqFrom, persistentStorageAvailable, releaseLiveFlush, saveLive, saveSwipe, watchLiveConflicts, type LiveLoadReport } from "@/lib/pivot/save";
import { CAREER_DOORS, DoorBar, DoorContext, DoorSheet, useOpenDoor, type OpenDoor } from "@/components/pivot/CareerDoors";
import { careerCommentary, hofTier, palmares } from "@/lib/pivot/legacy";
import { settleYearTitle } from "@/lib/pivot/league";
import type {
  ArchiveCareer,
  AttrKey,
  CareerTab,
  DifficultyId,
  HiddenKey,
  LogEntry,
  MarketOffer,
  PlayerState,
  Role,
  SavedPending,
  SavedStoryScript,
  SeasonRow,
  SeriesResult,
  StandingRow,
  Team,
  Fx,
} from "@/lib/pivot/types";

type Screen = "intro" | "setup" | "draft" | "career" | "result" | "archive";
type Tab = CareerTab;
type Pending =
  | { kind: "path" }
  | { kind: "call"; pick: number; flavor: string }
  | { kind: "story"; title: string; subtitle: string; options: Opt[]; script?: SavedStoryScript; eventId?: string; rebuild?: EventRebuild }
  | { kind: "recap"; row: SeasonRow; qualified: boolean; awardNote: string; door: string }
  | { kind: "playoff"; round: number; opponent: Team; nerves: string }
  | { kind: "fa"; offers: MarketOffer[]; desk: string }
  | { kind: "trade"; team: Team; pitch: string }
  | { kind: "trade-notice"; team: Team; from: string; pitch: string }
  | { kind: "retire" };

type Opt = { label: string; detail: string; run: (s: PlayerState) => { flavor: string; chips: string[] } };

class CareerGuard extends Component<{ children: ReactNode }, { crashed: boolean; error: Error | null }> {
  state = { crashed: false, error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { crashed: true, error };
  }
  componentDidCatch(error: Error, info: import("react").ErrorInfo) {
    if (import.meta.env.DEV) console.error("PIVOT 23 career view failed to render", error, info.componentStack);
  }
  render() {
    if (this.state.crashed) {
      return <CrashFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}

let logId = 1;
function nid() {
  return `l${logId++}`;
}

function optsFromEvent(
  ev: { id?: string; choices: { label: string; detail: string; fx: (s: PlayerState) => Fx }[] },
  s: PlayerState,
): Opt[] {
  return ev.choices.map((c) => ({
    label: fillTemplate(c.label, s),
    detail: fillTemplate(c.detail, s),
    run: (p) => {
      const fx = c.fx(p);
      const chips = chipsFromFx(fx, ATTR_LABELS);
      applyChoiceFx(p, fx, ev.id ?? "story");
      return { flavor: fillTemplate(fx.flavor, p), chips };
    },
  }));
}

function pendingFromEvent(
  ev: { id: string; title: string; subtitle: string; choices: { label: string; detail: string; fx: (s: PlayerState) => import("@/lib/pivot/types").Fx }[] },
  script: SavedStoryScript,
  s: PlayerState,
): Pending {
  const rebuild = eventRebuildOf(s, ev.id);
  return {
    kind: "story",
    title: fillTemplate(ev.title, s),
    subtitle: fillTemplate(ev.subtitle, s),
    script,
    eventId: ev.id,
    ...(rebuild ? { rebuild } : {}),
    options: optsFromEvent(ev, s),
  };
}

function hydratePending(raw: SavedPending | Pending | null, s: PlayerState): Pending | null {
  if (!raw) return null;
  if (raw.kind === "hold") return null;
  if (raw.kind === "story") {
    const ev = storyEventById(s, raw.eventId, raw.script, raw.rebuild);
    const runs = optsFromEvent(ev, s);
    const options = (raw.options.length ? raw.options : ev.choices).map((o, i) => {
      const label = fillTemplate(o.label, s);
      const match = runs.find((r) => r.label === label || r.label === o.label) ?? runs[i];
      return {
        label,
        detail: fillTemplate(o.detail, s),
        run: match?.run ?? ((p) => {
          applyFx(p, { flavor: "Si va avanti." });
          return { flavor: "La pagina si è persa. Si va avanti.", chips: [] };
        }),
      };
    });
    return {
      kind: "story",
      title: raw.title,
      subtitle: raw.subtitle,
      script: raw.script,
      eventId: raw.eventId,
      ...(raw.rebuild ? { rebuild: raw.rebuild } : {}),
      options,
    };
  }
  return raw as Pending;
}

/** The pending card a live save stores. An answered story card (still on screen during its hold) is stored as none. */
function savedPendingOf(p: Pending | null, resolved: Pending | null, carry?: { from: Pending; next: Pending } | null): SavedPending | null {
  /* A decision still on screen during a cosmetic hold is saved as already answered: the card that
     follows it (if any) is what a reload must show. */
  if (p !== null && p === resolved) return carry && carry.from === p ? (carry.next as SavedPending) : null;
  return p as SavedPending | null;
}

let bootReport: LiveLoadReport = { state: "none", version: undefined, backedUp: false };

type NewLifeOrigin = "intro" | "replay";
type NewLifeDialog = { ask: Exclude<NewLifeAsk, "none">; origin: NewLifeOrigin; error: string | null };

export function PivotApp() {
  const bootRef = useRef<ReturnType<typeof loadLive> | undefined>(undefined);
  if (bootRef.current === undefined) {
    let live: ReturnType<typeof loadLive> = null;
    if (typeof window !== "undefined") {
      try {
        live = loadLive();
        bootReport = lastLoadReport();
        // A finished career already safe in the archive is not a career to resume.
        if (live) {
          const done = archiveStateOf(live.player.careerId);
          if (done.finished && done.archived && clearLive()) live = null;
        }
      } catch {
        live = null;
      }
    }
    bootRef.current = live;
    if (live) logId = Math.max(logId, live.logSeq || 1);
  }
  const boot = bootRef.current;
  const [screen, setScreen] = useState<Screen>(
    boot?.screen === "draft" || boot?.screen === "career" ? boot.screen : "intro",
  );
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("PG");
  const [nat, setNat] = useState("Italia");
  const [number, setNumber] = useState(23);
  const [difficulty, setDifficulty] = useState<DifficultyId>("pro");
  const [premiere, setPremiere] = useState(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  // The premiere plays once per page load. Leaving the home before it ends (Inizia, Archivio, a resumed
  // career) closes it, so coming back to the home never replays it from the start.
  if (premiere && screen !== "intro") setPremiere(false);
  const [player, setPlayer] = useState<PlayerState | null>(boot?.player ?? null);
  const [pending, setPending] = useState<Pending | null>(() => {
    if (!boot?.player) return null;
    try {
      const next = withPlayer(boot.player, () => hydratePending(boot.pending as SavedPending | null, boot.player));
      if (next) return next;
    } catch {
      return null;
    }
    if (boot.screen !== "career") return null;
    return {
      kind: "story",
      title: t("resumeTitle"),
      subtitle: t("resumeSub"),
      options: [
        {
          label: t("resumeGo"),
          detail: t("resumeGoDetail"),
          run: (p) => {
            applyFx(p, { flavor: "Si va avanti." });
            return { flavor: "Si va avanti.", chips: [] };
          },
        },
      ],
    };
  });
  /* The open door is saved as before (`LiveSave.tab` / pivot-v2-swipe). A decision waiting in the
     diary always wins: the career reopens on Storia and no sheet is restored on top of it. */
  const [tab, setTab] = useState<Tab>(() => {
    if (pending) return "log";
    if (typeof window !== "undefined") {
      const sw = loadSwipe();
      if (sw?.tab === "log" || sw?.tab === "season" || sw?.tab === "league" || sw?.tab === "career") return sw.tab;
    }
    return (boot?.tab as Tab) || "log";
  });
  const [log, setLog] = useState<LogEntry[]>(boot?.log || []);
  const [fxChips, setFxChips] = useState<Record<string, string[]>>({});
  const chipTimers = useRef<number[]>([]);
  const [locked, setLocked] = useState(false);
  const holdTimer = useRef(0);
  const gestureUntil = useRef(0);
  const gestureToken = useRef("");
  const consumedDraftRound = useRef<number | null>(null);
  const finishedCareerKey = useRef<string | null>(null);
  const homeHeroRef = useRef<HTMLElement>(null);
  const simTimer = useRef(0);
  const [archive, setArchive] = useState<ArchiveCareer[]>(() => {
    try {
      return loadArchive();
    } catch {
      return [];
    }
  });
  // G1 DEF-03: an archive the boot load could not read is reported, never dropped in silence.
  const [archiveLoadNote] = useState(() => lastArchiveLoad());

  function holdThen(ms: number, fn: () => void) {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    setLocked(true);
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = 0;
      if (!livePersistenceAllowed()) return;
      setLocked(false);
      fn();
    }, ms);
  }
  const [viewing, setViewing] = useState<ArchiveCareer | null>(null);
  const [simBusy, setSimBusy] = useState(false);
  const [simShow, setSimShow] = useState(false);
  const [simSlow, setSimSlow] = useState(false);
  const [saveMissed, setSaveMissed] = useState(false);
  const simJob = useRef<ReturnType<typeof openCareerSim> | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const saveGen = useRef(0);
  const lang = useLang();
  const [newLife, setNewLife] = useState<NewLifeDialog | null>(null);
  const newLifeBusy = useRef(false);
  const [storageOff] = useState(() => typeof window !== "undefined" && !persistentStorageAvailable());
  const [loadNotice, setLoadNotice] = useState<LiveLoadReport | null>(() =>
    bootReport.state === "corrupt" || bootReport.state === "future" || bootReport.state === "incompatible" || bootReport.state === "migrated"
      ? bootReport
      : null,
  );
  const [otherTab, setOtherTab] = useState(false);
  const [archiveNote, setArchiveNote] = useState<string | null>(null);
  const playerRef = useRef(player);
  playerRef.current = player;

  useEffect(
    () => watchLiveConflicts(() => playerRef.current?.careerId ?? null, () => setOtherTab(true)),
    [],
  );

  // Finished = this career already has an archive entry (persisted or only in memory).
  const playerDone = !!player?.careerId && archive.some((c) => c.careerId === player.careerId);

  useLayoutEffect(() => {
    document.documentElement.classList.remove("pivot-live", "pivot-ready");
    initLang();
  }, []);

  // A recovery notice on the first screen must not sit behind the splash (see src/boot-signal.ts).
  const recoveryAtBoot = loadNotice !== null && loadNotice.state !== "migrated" && screen === "intro";
  useLayoutEffect(() => {
    if (recoveryAtBoot) signalBootAttention("recovery");
  }, [recoveryAtBoot]);

  // Fallback without :has(): mark the home hero (and the app) when 5 CTAs are present.
  useLayoutEffect(() => {
    const el = homeHeroRef.current;
    if (!el) return;
    const sync = () => {
      const n = el.querySelectorAll(":scope > .primary-btn, :scope > .ghost-btn").length;
      const five = n >= 5;
      el.classList.toggle("home-five-cta", five);
      el.closest(".pivot-app")?.classList.toggle("home-five-cta", five);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, { childList: true });
    return () => {
      mo.disconnect();
      el.classList.remove("home-five-cta");
      el.closest(".pivot-app")?.classList.remove("home-five-cta");
    };
  }, [screen]);

  useEffect(() => {
    const lean =
      typeof navigator !== "undefined" && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2;
    document.documentElement.classList.toggle("pivot-lean", lean);
  }, []);

  // LivePersistenceBoundary owns native lifecycle ordering; no second pagehide listener here.
  useEffect(() => registerLiveFlush(flushLive), []);

  useEffect(() => {
    const last = { t: 0, x: 0, y: 0 };
    const onClick = (event: MouseEvent) => {
      const now = performance.now();
      const dist = Math.hypot(event.clientX - last.x, event.clientY - last.y);
      if (last.t > 0 && now - last.t < 120 && dist < 12) {
        event.stopPropagation();
        event.preventDefault();
        return;
      }
      last.t = now;
      last.x = event.clientX;
      last.y = event.clientY;
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => () => {
    saveGen.current += 1;
    simJob.current = null;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = 0;
    if (simTimer.current) window.clearTimeout(simTimer.current);
    chipTimers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    if (screen !== "setup") return;
    // Inizia unmounts the home: without this the setup opened at the home's scroll offset (landscape
    // phones) and keyboard focus fell back to <body>.
    window.scrollTo(0, 0);
    const active = document.activeElement;
    if (!active || active === document.body) document.getElementById("setup-title")?.focus({ preventScroll: true });
  }, [screen]);

  useEffect(() => {
    if (screen !== "career" || !pending) return;
    const el = document.querySelector<HTMLElement>("[data-pending]");
    if (!el) return;
    revealPending(el);
    // The control that was just used is gone with the old card: hand focus to the new one so a
    // keyboard or screen-reader user continues from here instead of the top of the page.
    const active = document.activeElement;
    if (!active || active === document.body) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  }, [pending, log.length, screen]);

  const tabRef = useRef(tab);
  tabRef.current = tab;
  const pendingRef = useRef(pending);
  /* G1 DEF-01: the story card whose option was just applied. It stays on screen during the hold, but
     the player already carries its effects: a save written in that window stores no pending card, so a
     reload resumes past the decision instead of offering it (and its effects) a second time. */
  const resolvedPendingRef = useRef<Pending | null>(null);
  /* Playoff win: the next round is decided at the click, the recap hold only delays showing it. */
  const carryPendingRef = useRef<{ from: Pending; next: Pending } | null>(null);
  const logRef = useRef(log);
  const screenRef = useRef(screen);
  pendingRef.current = pending;
  logRef.current = log;
  screenRef.current = screen;

  function flushLive() {
    if (!livePersistenceAllowed()) return false;
    const screenNow = screenRef.current;
    const playerNow = playerRef.current;
    if ((screenNow !== "draft" && screenNow !== "career") || !playerNow) return false;
    try {
      const raw = localStorage.getItem("pivot-v2-save");
      if (raw) {
        const storedId = JSON.parse(raw)?.player?.careerId;
        if (storedId !== playerNow.careerId) return false;
      }
    } catch {
      return false;
    }
    const pendingNow = pendingRef.current;
    const logNow = logRef.current;
    saveGen.current += 1;
    return saveLive({
      player: playerNow,
      pending: savedPendingOf(pendingNow, resolvedPendingRef.current, carryPendingRef.current),
      log: logNow,
      screen: screenNow,
      tab: tabRef.current,
      logSeq: logSeqFrom(logNow),
    });
  }

  useEffect(() => {
    if (screen !== "draft" && screen !== "career") return;
    const prev = loadSwipe();
    saveSwipe({ tab, dir: prev?.dir || "next", hint: prev?.hint ?? false });
  }, [tab, screen]);

  /* G1-R1: the pending card this save effect last saw. When it changes, the player has just confirmed
     a decision: that save is written at once, so a tab killed right after the click (no pagehide, e.g. a
     mobile browser evicting it) still has the decision. Other changes keep the deferred, idle-time save. */
  const savedPendingRef = useRef(pending);
  useEffect(() => {
    if ((screen !== "draft" && screen !== "career") || !player) return;
    const decided =
      (savedPendingRef.current !== null && savedPendingRef.current !== pending) ||
      (pending !== null && pending === resolvedPendingRef.current);
    savedPendingRef.current = pending;
    const gen = ++saveGen.current;
    const run = () => {
      if (gen !== saveGen.current || !livePersistenceAllowed()) return;
      const wrote = saveLive({
        player,
        pending: savedPendingOf(pending, resolvedPendingRef.current, carryPendingRef.current),
        log,
        screen,
        tab: tabRef.current,
        logSeq: logSeqFrom(log),
      });
      if (gen === saveGen.current) setSaveMissed(!wrote);
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (decided) {
      run();
      return;
    }
    let idle = 0;
    const t = window.setTimeout(() => {
      if (gen !== saveGen.current || !livePersistenceAllowed()) return;
      if (w.requestIdleCallback) idle = w.requestIdleCallback(run, { timeout: 900 });
      else run();
    }, 360);
    return () => {
      window.clearTimeout(t);
      if (idle && w.cancelIdleCallback) w.cancelIdleCallback(idle);
    };
  }, [player, pending, log, screen]);

  useEffect(() => {
    if (screen === "career") return;
    chipTimers.current.forEach((id) => window.clearTimeout(id));
    chipTimers.current = [];
  }, [screen]);

  function takeGesture(token: string) {
    if (!livePersistenceAllowed()) return false;
    /* G3-B01: during a hold the decision buttons are only pointer-events:none, so keyboard
       (Enter/Space) still reaches them after the 600 ms window. A decision already taken owns
       the hold: refuse every other decision until its transition has run. */
    if (holdTimer.current) return false;
    const now = performance.now();
    if (gestureToken.current === token && now < gestureUntil.current) return false;
    gestureToken.current = token;
    gestureUntil.current = now + 600;
    return true;
  }

  function pushLog(e: Omit<LogEntry, "id">, chips?: string[]) {
    const id = nid();
    const clean = {
      ...e,
      ...(typeof e.body === "string" ? { body: tidyText(e.body) } : {}),
      ...(typeof e.result === "string" ? { result: tidyText(e.result) } : {}),
    };
    setLog((prev) => [...prev, { ...clean, id }]);
    if (!chips?.length) return;
    setFxChips((prev) => ({ ...prev, [id]: chips }));
    const born = performance.now();
    const schedule = consequenceSchedule(born);
    const timer = window.setTimeout(() => {
      setFxChips((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, schedule.removeAt - born);
    chipTimers.current.push(timer);
  }

  function startDraft() {
    if (!livePersistenceAllowed()) return;
    releaseLiveFlush();
    // Test-only (dev server, never in a production build): e2e can open a career on a gated engine, e.g. 2.24.
    const forced = import.meta.env.DEV ? localStorage.getItem("pivot-e2e-engine") || undefined : undefined;
    // Future DEV experiments must use isolated laboratory memory, never live storage keys.
    if (forced && !canPersistEngineVersion(forced)) return;
    const s = freshPlayer(
      careerName(name),
      role,
      nat,
      Number.isFinite(number) ? Math.max(0, Math.min(99, number)) : 23,
      difficulty,
      undefined,
      forced,
    );
    if (forced) s.engineVersion = forced;
    withPlayer(s, () => {
      s.rivalName = pick(RIVAL_NAMES);
      s.coachName = pick(COACH_NAMES);
    });
    refreshOverall(s);
    setPlayer(s);
    setScreen("draft");
  }

  function identity() {
    return {
      name: careerName(name),
      role,
      nationality: nat,
      number: Number.isFinite(number) ? Math.max(0, Math.min(99, number)) : 23,
    };
  }

  function cancelSim() {
    simJob.current = null;
    setSimBusy(false);
    setSimShow(false);
    setSimSlow(false);
  }

  function runOneSim() {
    if (simBusy || !livePersistenceAllowed()) return;
    releaseLiveFlush();
    setSimBusy(true);
    setSimShow(false);
    setSimSlow(false);
    let job: ReturnType<typeof openCareerSim>;
    try {
      job = openCareerSim({ ...identity(), difficulty });
    } catch {
      cancelSim();
      return;
    }
    simJob.current = job;
    const t0 = performance.now();
    const pump = () => {
      if (simJob.current !== job || !livePersistenceAllowed()) return;
      const elapsed = performance.now() - t0;
      if (elapsed >= 1000) setSimShow(true);
      if (elapsed >= 10000) setSimSlow(true);
      try {
        const done = advanceCareerSim(job);
        if (!done) {
          window.setTimeout(pump, 0);
          return;
        }
        const entry = withLegacyFacts(toArchive(job.s), job.s);
        const all = saveArchive(entry);
        noteArchive(entry.id);
        simJob.current = null;
        setArchive(all);
        setPlayer(job.s);
        setPending(null);
        setLog([]);
        setSimBusy(false);
        setSimShow(false);
        setSimSlow(false);
        // A quick sim never had a live save of its own; only an archived career may clear one.
        if (isArchivePersisted(entry.id)) clearLive();
        setScreen("result");
      } catch {
        cancelSim();
      }
    };
    window.setTimeout(pump, 0);
  }

  function chooseDraft(cardIndex: number) {
    if (!player || !takeGesture("draft")) return;
    if (consumedDraftRound.current === player.round) return;
    consumedDraftRound.current = player.round;
    const s = structuredClone(player);
    applyDraftCard(s, s.round, cardIndex);
    if (s.round >= allDraftRounds().length) finishDraft(s);
    setPlayer(s);
  }

  function beginCareer() {
    if (!player || !takeGesture("begin")) return;
    const s = structuredClone(player);
    s.overall = startOverallOf(s);
    s.peakOverall = startOverallOf(s);
    setLog([]);
    setTab("log");
    setScreen("career");
    setPlayer(s);
    setPending({ kind: "path" });
    pushLog({
      kind: "narrative",
      body: `Il Draft si avvicina. ${s.name}, ${draftWho(s.role, s.nationality)}, deve scegliere i primi passi da professionista.`,
    });
  }

  function afterPath(path: "NCAA" | "Europa" | "G-League") {
    if (!player || !takeGesture("path")) return;
    const s = structuredClone(player);
    const beforeTeam = s.overall;
    const landed = withPlayer(s, () => {
      startProPath(s, path);
      const land = revealDraftLanding(s);
      s.choiceLog.push({ season: 0, title: "Percorso", pick: path });
      s.choiceLog.push({ season: 0, title: "Chiamata", pick: `${land.pick}ª · ${land.team.name}` });
      const flavor = `${pathFeel(path, s.team.name, s)} Sei la ${land.pick}ª scelta. Contratto: ${s.contract.years} ${s.contract.years === 1 ? "anno" : "anni"} a ${s.contract.annualM} milioni.`;
      return { pick: land.pick, flavor };
    });
    setPlayer(s);
    setPending({ kind: "call", pick: landed.pick, flavor: landed.flavor });
    pushLog({
      kind: "narrative",
      body: `${path}. Il mestiere si è mosso: overall ${displayOverall(beforeTeam)} → ${displayOverall(s.overall)}. Poi squilla il telefono: ${landed.pick}ª scelta, ${s.team.name}.`,
    });
  }

  function afterCall() {
    if (!player || !takeGesture("call")) return;
    const s = structuredClone(player);
    s.season = 1;
    setPlayer(s);
    queuePreseason(s, 1);
  }

  function queuePreseason(s: PlayerState, n: number, intro?: string) {
    if (intro) pushLog({ kind: "narrative", body: intro });
    s.season = n;
    withPlayer(s, () => queuePreseasonInner(s, n));
  }

  function queuePreseasonInner(s: PlayerState, n: number) {
    const echoes = settleCareerMemory(s, n);
    if (echoes.length) pushLog({ kind: "narrative", body: echoes.join(" ") });
    const scripted = scriptedSeasonEvent(s, n);
    if (scripted) {
      if (!s.usedEventIds.includes(scripted.id)) s.usedEventIds.push(scripted.id);
      const script: SavedStoryScript = scriptedSeasonSlot(s, n) ?? "pool";
      setPending(pendingFromEvent(scripted, script, s));
      return;
    }
    if (shouldOfferTrade(s, n) && n !== 12) {
      const t = buildTradeOffer(s);
      if (shouldForceTrade(s)) {
        const dest = t.team;
        const from = acceptForcedPreseasonTrade(s, dest, n);
        setPlayer(s);
        setPending({ kind: "trade-notice", team: dest, from, pitch: t.pitch });
        return;
      }
      setPending({ kind: "trade", team: t.team, pitch: t.pitch });
      return;
    }
    const ev = pickStoryEvent(s, n);
    const script: SavedStoryScript = ev.id.startsWith("late-")
      ? "late"
      : ev.id.startsWith("quiet-")
        ? "quiet"
        : "pool";
    setPending(pendingFromEvent(ev, script, s));
  }
  function runSeason(s: PlayerState) {
    const n = s.season || 1;
    withPlayer(s, () => {
      const row = simulateRegularSeason(s, n);
      const qualified = qualifiesPlayoffs(s, row);
      const rec = teamRecord(row);
      const awardNote = row.awards.length ? "" : noAwardLine(s);
      const door = qualified
        ? rec.seed
          ? doorLine(s, "in-seed", rec.seed, rec.conf)
          : doorLine(s, "in")
        : doorLine(s, "out");
      setPlayer(s);
      setPending({ kind: "recap", row, qualified, awardNote, door });
      setTab("log");
    });
  }

  function continueAfterRecap(qualified: boolean) {
    if (!player || !takeGesture("recap")) return;
    holdThen(HOLD_RECAP_MS, () => continueAfterRecapInner(qualified));
  }

  function continueAfterRecapInner(qualified: boolean) {
    if (!player) return;
    const s = structuredClone(player);
    const last = s.seasonHistory[s.seasonHistory.length - 1];
    pushLog({
      kind: "recap",
      title: last ? `Stagione ${last.season} · ${getSeasonDisplayLabel(last.season)}` : "Stagione",
      extraClass: "recap",
      resolved: true,
      row: last,
      result: pending?.kind === "recap" ? pending.door : qualified
        ? "Dentro. I playoff partono."
        : "Fuori. Si gira pagina.",
    });
    withPlayer(s, () => {
      if (qualified) {
        beginPlayoffs(s);
        const opp = pickPlayoffOpponent(s, 0);
        setPlayer(s);
        setPending(openPlayoff(s, 0, opp));
        return;
      }
      if (last && !last.playoff) last.playoff = "Fuori";
      settleYearTitle(s, false);
      setPlayer(s);
      goOffseasonOrEnd(s);
    });
  }

  function pickPlayoff(choiceIndex: number) {
    if (!player || pending?.kind !== "playoff" || !takeGesture("playoff")) return;
    const s = structuredClone(player);
    const { round, opponent } = pending;
    const before = s.overall;
    const beforeAttrs = {
      attrs: { ...s.attrs },
      morale: s.morale,
      overall: s.overall,
    };
    const choice = playoffChoicesFor(s, round)[choiceIndex];
    const res = withPlayer(s, () => resolvePlayoffRound(s, s.season, round, choiceIndex, opponent));
    const chips = chipsFromSnapshot(beforeAttrs, s, ATTR_LABELS);
    s.choiceLog.push({
      season: s.season,
      title: playoffRounds(s)[round] || "Playoff",
      pick: choice?.label || "Scelta",
    });
    setPlayer(s);
    pushLog({
      kind: "playoff",
      title: playoffRounds(s)[round],
      body: `vs ${opponent.name}`,
      chosen: choice?.label,
      result: withOvr(res.flavor, before, s.overall),
      resolved: true,
      extraClass: res.champion ? "title-win" : "playoff",
      ovrBefore: before,
      ovrAfter: s.overall,
      series: res.series,
    }, chips);
    if (res.champion) {
      setPending(null);
      holdThen(HOLD_FINALS_MS, () => goOffseasonOrEnd(s));
      return;
    }
    if (!res.win) {
      goOffseasonOrEnd(s);
      return;
    }
    const nextOpp = withPlayer(s, () => pickPlayoffOpponent(s, round + 1));
    const next = openPlayoff(s, round + 1, nextOpp);
    // G1: save the answered round and the next one now; the recap hold is cosmetic only.
    carryPendingRef.current = { from: pending, next };
    resolvedPendingRef.current = pending;
    holdThen(HOLD_RECAP_MS, () => setPending(next));
  }

  function goOffseasonOrEnd(s: PlayerState) {
    const step = offseasonStep(s);
    if (step === "finish") {
      finish(s);
      return;
    }
    if (step === "offer") {
      setPlayer(s);
      setPending({ kind: "retire" });
      return;
    }
    if (step === "play-final") {
      const next = s.season + 1;
      queuePreseason(s, next);
      setPlayer({ ...s, season: next });
      return;
    }
    continueAfterSummer(s);
  }

  function continueAfterSummer(s: PlayerState) {
    const step = offseasonStep(s);
    if (step === "finish") {
      finish(s);
      return;
    }
    if (step === "play-final") {
      const next = s.season + 1;
      queuePreseason(s, next);
      setPlayer({ ...s, season: next });
      return;
    }
    const row = applyAutoOffseason(s, s.season);
    const feel = withPlayer(s, () => summerFeel(s, row.label));
    pushLog({
      kind: "offseason",
      title: "Estate",
      result: withOvr(`${endSentence(feel)} ${row.line || "Mantenimento"}.`, row.before, row.after),
      resolved: true,
      extraClass: "offseason",
      ovrBefore: row.before,
      ovrAfter: row.after,
    });
    tickContract(s);
    setPlayer(s);
    if (isContractYear(s, s.season + 1) || s.contract.yearsRemaining <= 0) {
      const offers = buildFaOffers(s);
      setPending({
        kind: "fa",
        offers,
        desk: withPlayer(s, () => faDeskLine(s, offers.some((o) => o.kind === "extension"), s.team.name)),
      });
      return;
    }
    if (row.tradeDest) {
      const completedSeason = s.season;
      s.season = completedSeason + 1;
      if (row.tradeForced) {
        const dest = row.tradeDest;
        const from = acceptForcedSummerTrade(s, dest, completedSeason);
        setPlayer(s);
        setPending({
          kind: "trade-notice",
          team: dest,
          from,
          pitch: row.line || `${dest.city} ha chiuso senza chiederti il permesso.`,
        });
        return;
      }
      setPlayer(s);
      setPending({
        kind: "trade",
        team: row.tradeDest,
        pitch: row.line || `${row.tradeDest.name} è sul foglio. Puoi salire o restare.`,
      });
      return;
    }
    const next = s.season + 1;
    queuePreseason(s, next);
    setPlayer({ ...s, season: next });
  }

  function pickOffer(offer: MarketOffer) {
    if (!player || !takeGesture("offer")) return;
    const s = structuredClone(player);
    const before = s.overall;
    const old = acceptOffer(s, offer);
    s.choiceLog.push({
      season: s.season,
      title: "Agenzia libera",
      pick: `${offer.team.name} · ${offer.years}×$${offer.annualM}M`,
    });
    const staying = old === s.team.name || offer.kind === "extension";
    pushLog({
      kind: "market",
      title: staying ? "Rinnovo" : "Trasferimento",
      result: staying
        ? withOvr(`Resti a ${s.team.name}: ${offer.years} anni a $${offer.annualM}M a stagione.`, before, s.overall)
        : withOvr(`Lasci ${old} per ${s.team.name}: ${offer.years} anni a $${offer.annualM}M a stagione.`, before, s.overall),
      resolved: true,
      extraClass: staying ? "market" : "market-move",
      ovrBefore: before,
      ovrAfter: s.overall,
    });
    const next = s.season + 1;
    s.season = next;
    setPlayer(s);
    setPending(null);
    holdThen(HOLD_MARKET_MS, () => queuePreseason(s, next));
  }

  function onTrade(go: boolean) {
    if (!player || pending?.kind !== "trade" || !takeGesture("trade")) return;
    const s = structuredClone(player);
    const before = s.overall;
    if (go) {
      const old = acceptTrade(s, pending.team);
      s.choiceLog.push({ season: s.season, title: "Scambio", pick: pending.team.name });
      pushLog({
        kind: "market",
        title: "Trasferimento",
        result: withOvr(`Lo scambio si fa: da ${old} a ${s.team.name}.`, before, s.overall),
        resolved: true,
        extraClass: "market-move",
        ovrBefore: before,
        ovrAfter: s.overall,
      });
    } else {
      refuseTrade(s);
      s.choiceLog.push({ season: s.season, title: "Scambio", pick: "Resto" });
      pushLog({
        kind: "market",
        result: withOvr(`Rifiuti. Resti a ${s.team.name}, che apprezza la fedeltà.`, before, s.overall),
        resolved: true,
        extraClass: "market",
        ovrBefore: before,
        ovrAfter: s.overall,
      });
    }
    setPlayer(s);
    const nextPending = withPlayer(s, () => {
      const { event, script } = eventAfterMarket(s);
      return pendingFromEvent(event, script, s);
    });
    setPending(null);
    holdThen(HOLD_MARKET_MS, () => setPending(nextPending));
  }

  function onForcedTradeAck() {
    if (!player || pending?.kind !== "trade-notice" || !takeGesture("trade-ack")) return;
    const s = structuredClone(player);
    pushLog({
      kind: "market",
      title: "Scambio chiuso",
      result: `La dirigenza ha deciso: da ${pending.from} a ${pending.team.name}. ${pending.pitch}`,
      resolved: true,
      extraClass: "market-move",
    });
    const { event, script } = withPlayer(s, () => eventAfterMarket(s));
    setPlayer(s);
    setPending(pendingFromEvent(event, script, s));
  }

  function onStory(opt: Opt) {
    if (!player || !takeGesture("story")) return;
    const s = structuredClone(player);
    const before = s.overall;
    const outcome = withPlayer(s, () => opt.run(s));
    s.choiceLog.push({ season: s.season, title: pending?.kind === "story" ? pending.title : "Scelta", pick: opt.label });
    resolvedPendingRef.current = pending;
    setPlayer(s);
    pushLog({
      kind: "decision",
      title: pending && pending.kind === "story" ? pending.title : "Decisione",
      chosen: opt.label,
      result: withOvr(outcome.flavor, before, s.overall),
      resolved: true,
      ovrBefore: before,
      ovrAfter: s.overall,
    }, outcome.chips);
    const snapshot = s;
    holdThen(HOLD_TITLE_MS, () => runSeason(snapshot));
  }

  function onRetire(extra: boolean) {
    if (!player || pending?.kind !== "retire" || !takeGesture("retire")) return;
    const s = structuredClone(player);
    recordRetirementChoice(s, extra);
    if (extra) {
      s.extraSeason = true;
      withPlayer(s, () => applyFx(s, { development: 0.4, form: 1, flavor: "Un'altra stagione." }));
      setPlayer(s);
      continueAfterSummer(s);
      return;
    }
    finish(s);
  }

  function finish(s: PlayerState) {
    if (!livePersistenceAllowed()) return;
    const key = `${s.seed}:${s.seasonHistory.length}:${s.age}`;
    if (finishedCareerKey.current === key) return;
    finishedCareerKey.current = key;
    const entry = withLegacyFacts(toArchive(s), s);
    const all = saveArchive(entry);
    noteArchive(entry.id);
    setArchive(all);
    setPlayer(s);
    setPending(null);
    // The live save goes only once the archive copy is in storage that outlives the tab.
    if (isArchivePersisted(entry.id)) clearLive();
    setScreen("result");
  }

  /** Tells the player when the archive did not persist or pushed an old career out. */
  function noteArchive(id: string) {
    if (!isArchivePersisted(id)) {
      setArchiveNote(t(lastArchiveWrite().reason === "quota" ? "archiveQuota" : "archiveUnsaved", lang));
      return;
    }
    const gone = lastArchiveEvicted()[0];
    setArchiveNote(gone ? tf("archiveEvicted", { limit: ARCHIVE_LIMIT, name: gone.name }, lang) : null);
  }

  function careerFacts() {
    const careerId = player?.careerId ?? loadLive()?.player.careerId ?? null;
    const done = archiveStateOf(careerId);
    return { hasLive: !!player || hasLiveSave(), finished: done.finished, archived: done.archived };
  }

  /** "Nuova vita" / "Un'altra vita": asks first whenever something could be lost. */
  function requestNewLife(origin: NewLifeOrigin) {
    if (!livePersistenceAllowed()) return;
    if (newLifeBusy.current || newLife) return;
    const ask = newLifeAsk(careerFacts());
    if (ask === "none") {
      startNewLife(origin, false);
      return;
    }
    setNewLife({ ask, origin, error: null });
  }

  /** Keyboard cancel. The button is still there; nothing is under the pointer. */
  function dismissNewLife() {
    setNewLife(null);
  }

  /**
   * Pointer cancel. Capture the gesture so pointerup cannot fall through to
   * "Un'altra vita", and unmount only after the click that belongs to this
   * press. Unmounting inside the press is what makes the hit land underneath.
   */
  function dismissFromPointer(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* the pointer may already be captured */
    }
    const finish = () => setNewLife(null);
    const onUp = (ev: PointerEvent) => {
      ev.preventDefault();
      ev.stopPropagation();
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onUp, true);
      document.addEventListener(
        "click",
        (click) => {
          click.preventDefault();
          click.stopPropagation();
          finish();
        },
        { capture: true, once: true },
      );
      window.setTimeout(finish, 0);
    };
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onUp, true);
  }

  function startNewLife(origin: NewLifeOrigin, confirmed: boolean) {
    if (!livePersistenceAllowed()) return;
    if (newLifeBusy.current) return;
    newLifeBusy.current = true;
    try {
      const cleared = clearLive();
      if (!cleared && confirmed) {
        // Nothing was deleted: say so and keep the career.
        setNewLife((d) => (d ? { ...d, error: t("nlDeleteFailed", lang) } : d));
        return;
      }
      setNewLife(null);
      setArchiveNote(null);
      setOtherTab(false);
      finishedCareerKey.current = null;
      setPlayer(null);
      setPending(null);
      setLog([]);
      setScreen(origin === "intro" ? "setup" : "intro");
    } finally {
      newLifeBusy.current = false;
    }
  }

  function retryArchive() {
    if (!livePersistenceAllowed()) return;
    if (!player || newLifeBusy.current) return;
    newLifeBusy.current = true;
    try {
      const entry = loadArchive().find((c) => c.careerId === player.careerId);
      if (entry) setArchive(saveArchive(entry));
      if (entry && isArchivePersisted(entry.id)) {
        setNewLife(null);
        setArchiveNote(t("nlRetryOk", lang));
      } else {
        setNewLife((d) => (d ? { ...d, error: t("nlRetryFailed", lang) } : d));
      }
    } finally {
      newLifeBusy.current = false;
    }
  }

  const chartData = useMemo(() => {
    if (!player) return [];
    const curve = idealCurveSeries(player);
    const byAge = new Map(player.seasonHistory.map((r) => [r.age, r.overall]));
    return curve.map((c) => ({
      age: c.age,
      curva: c.curva,
      overall: byAge.get(c.age),
    }));
  }, [player]);

  return (
    <div className="pivot-stage">
      <SideRail side="left" lang={lang} placeholder={t("adReserved", lang)} />
      <div className={screen === "career" ? "pivot-app career-mode" : "pivot-app"}>
      <div className="app-notices" role="status" aria-live="polite">
        {storageOff && screen !== "result" && screen !== "archive" ? <p className="app-notice">{t("storageOff", lang)}</p> : null}
        {loadNotice && screen === "intro" ? (
          <div className="app-notice">
            <p>
              {t(loadNotice.state === "future" ? "loadFuture" : loadNotice.state === "incompatible" ? "loadIncompatible" : loadNotice.state === "migrated" ? "loadMigrated" : "loadCorrupt", lang)}
              {loadNotice.state !== "migrated" ? ` ${t(loadNotice.backedUp ? "loadBackedUp" : "loadNotBackedUp", lang)}` : ""}
            </p>
            <button type="button" className="ghost-btn" onClick={() => setLoadNotice(null)}>{t("dismiss", lang)}</button>
          </div>
        ) : null}
        {screen === "intro" && archiveLoadNote.unreadable ? <p className="app-notice" data-archive-load="unreadable">{t("archiveUnreadable", lang)}</p> : null}
        {screen === "intro" && !archiveLoadNote.unreadable && archiveLoadNote.dropped > 0 ? (
          <p className="app-notice" data-archive-load="dropped">{archiveLoadNote.dropped === 1 ? t("archiveDroppedOne", lang) : tf("archiveDropped", { n: archiveLoadNote.dropped }, lang)}</p>
        ) : null}
        {otherTab && (screen === "career" || screen === "draft") ? <p className="app-notice">{t("otherTab", lang)}</p> : null}
        {saveMissed && screen === "draft" ? <p className="app-notice">{t("saveMiss", lang)}</p> : null}
        {screen === "career" && pending?.kind === "retire" && archive.length >= ARCHIVE_LIMIT && !archive.some((c) => c.careerId && c.careerId === player?.careerId) ? (
          <p className="app-notice">{tf("archiveFullSoon", { limit: ARCHIVE_LIMIT, name: archive[archive.length - 1]!.name }, lang)}</p>
        ) : null}
        {archiveNote && (screen === "result" || screen === "intro") ? <p className="app-notice">{archiveNote}</p> : null}
      </div>
      {screen === "intro" && (
        <section ref={homeHeroRef} className="intro-hero home-screen">
          <SoundToggle />
          {premiere ? (
            <button type="button" className="cine-skip" onClick={() => setPremiere(false)}>
              {t("skip", lang)}
            </button>
          ) : null}
          <div
            className="home-mark"
            onAnimationEnd={(event) => {
              if (event.animationName === "cineReveal") setPremiere(false);
            }}
          >
            <CourtMark number={23} size={168} brand premiere={premiere} />
          </div>
          <span className="eyebrow">{t("eyebrow", lang)}</span>
          <h1 className="display-title">PIVOT</h1>
          <p className="lede">{t("lede", lang)}</p>
          <div className="lang-row" role="group" aria-label={t("lang", lang)}>
            {DEMO_LANGS.map((id) => (
              <button
                key={id}
                type="button"
                className={`lang-btn ${lang === id ? "on" : ""}`}
                aria-pressed={lang === id}
                lang={LANG_TAG[id]}
                onClick={() => setLang(id)}
              >
                {LANG_NAMES[id]}
              </button>
            ))}
          </div>
          {player && (playerDone || player.originPath || player.round > 0) ? (
            <>
              {playerDone ? (
                <button className="primary-btn" onClick={() => setScreen("result")}>
                  {t("seeEnd", lang)}
                </button>
              ) : (
                <button
                  className="primary-btn"
                  onClick={() =>
                    setScreen(!player.originPath && player.round < allDraftRounds().length ? "draft" : "career")
                  }
                >
                  {t("resume", lang)}
                </button>
              )}
              <button
                className="ghost-btn mt-2.5"
                aria-haspopup="dialog"
                onClick={() => requestNewLife("intro")}
              >
                {t("newLife", lang)}
              </button>
            </>
          ) : (
            <button className="primary-btn" onClick={() => setScreen("setup")}>
              {t("start", lang)}
            </button>
          )}
          <button className="ghost-btn mt-2.5" onClick={() => setGuideOpen(true)}>
            {t("how", lang)}
          </button>
          {archive.length > 0 && (
            <button className="ghost-btn mt-2.5" onClick={() => { setViewing(null); setScreen("archive"); }}>
              {t("archive", lang)} · {archive.length}
            </button>
          )}
          <div className="totem-row totem-row-home">
            <InstagramLink lang={lang} />
            <p className="totem-credit totem-home">Powered by Totem</p>
            <SoonSocials lang={lang} />
          </div>
        </section>
      )}

      {screen === "setup" && (
        <section className="fade-in">
          <button className="back-link" onClick={() => setScreen("intro")}>
            <ChevronLeft className="size-4" aria-hidden="true" /> {t("home", lang)}
          </button>
          <h2 className="page-title" id="setup-title" tabIndex={-1}>{t("setupTitle", lang)}</h2>
          <p className="lede">{t("setupLede", lang)}</p>
          <label className="group-label" htmlFor="setup-name">{t("setupName", lang)}</label>
          <div className="group-card">
            <input id="setup-name" className="text-input" maxLength={CAREER_NAME_MAX} autoComplete="off" placeholder={t("namePlaceholder", lang)} value={name} onChange={(e) => setName(e.target.value)} aria-describedby="setup-name-count" />
            <span id="setup-name-count" className="name-count" aria-live="polite">{name.length}/{CAREER_NAME_MAX}</span>
          </div>
          <span className="group-label" id="setup-role-label">{t("setupRole", lang)}</span>
          <div className="grid grid-cols-2 gap-2 mb-6" role="group" aria-labelledby="setup-role-label">
            {(Object.keys(ROLES) as Role[]).map((r) => (
              <button key={r} className={`pill-btn ${role === r ? "selected" : ""}`} aria-pressed={role === r} onClick={() => setRole(r)}>
                {roleLabel(r, lang)}
              </button>
            ))}
          </div>
          <span className="group-label" id="setup-from-label">{t("setupFrom", lang)}</span>
          <div className="grid grid-cols-3 gap-2 mb-6" role="group" aria-labelledby="setup-from-label">
            {NATIONALITIES.map((n) => (
              <button
                key={n.id}
                className={`pill-btn nat-pill ${nat === n.id ? "selected" : ""}`}
                aria-pressed={nat === n.id}
                onClick={() => setNat(n.id)}
              >
                <span aria-hidden="true">
                  <FlagMark nation={n.id} size={16} />
                </span>
                {nationLabel(n.id, lang)}
              </button>
            ))}
          </div>
          <label className="group-label" htmlFor="setup-number">{t("setupNumber", lang)}</label>
          <div className="jersey-hero">
            <CourtMark number={Number.isFinite(number) ? number : 23} size={88} brand={number === 23} />
            <div>
              <div className="num tabular">{Number.isFinite(number) ? number : 23}</div>
              <div className="hint" id="setup-number-hint">{t("setupHint", lang)}</div>
            </div>
          </div>
          <input id="setup-number" aria-describedby="setup-number-hint" className="text-input mb-6 w-24 text-center" type="number" inputMode="numeric" min={0} max={99} value={number} onChange={(e) => setNumber(parseInt(e.target.value, 10) || 0)} />
          <span className="group-label" id="setup-diff-label">{t("setupDiff", lang)}</span>
          <div className="flex flex-col gap-2 mb-6" role="group" aria-labelledby="setup-diff-label">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                className={`diff-card ${difficulty === d.id ? "selected" : ""}`}
                aria-pressed={difficulty === d.id}
                onClick={() => setDifficulty(d.id)}
              >
                <span className="diff-head">
                  <b>{difficultyFace(d.id, lang).label}</b>
                  <em>{difficultyFace(d.id, lang).tag}</em>
                </span>
                <span className="diff-desc">{difficultyFace(d.id, lang).desc}</span>
              </button>
            ))}
          </div>
          <button className="primary-btn" onClick={startDraft} disabled={simBusy || name.trim().length < 1}>
            {t("setupDraft", lang)}
          </button>
          <button className="ghost-btn mt-2.5" onClick={runOneSim} disabled={simBusy || name.trim().length < 1}>
            {simShow ? <SaveGlyph /> : `${t("setupSim", lang)} · ${difficultyFace(difficulty, lang).label}`}
          </button>
          {simSlow ? (
            <div className="sim-note">
              <p>{t("simSlow", lang)}</p>
              <button type="button" className="ghost-btn mt-2.5" onClick={cancelSim}>{t("simCancel", lang)}</button>
            </div>
          ) : null}
        </section>
      )}

      {screen === "draft" && player && (
        <DraftView player={player} onPick={chooseDraft} onStart={beginCareer} />
      )}

      {screen === "career" && player && (
        <CareerGuard>
        <CareerView
          player={player}
          tab={tab}
          setTab={setTab}
          log={log}
          chips={fxChips}
          pending={pending}
          locked={locked}
          chartData={chartData}
          onPath={afterPath}
          onCall={afterCall}
          onStory={onStory}
          onRecap={continueAfterRecap}
          onPlayoff={pickPlayoff}
          onOffer={pickOffer}
          onTrade={onTrade}
          onForcedTradeAck={onForcedTradeAck}
          onRetire={onRetire}
          saveMissed={saveMissed}
        />
        </CareerGuard>
      )}

      {screen === "result" && player && (
        <ResultView player={player} entry={archive.find((c) => !!c.careerId && c.careerId === player.careerId) ?? null} onReplay={() => requestNewLife("replay")} onArchive={() => { setViewing(null); setScreen("archive"); }} />
      )}

      {screen === "archive" && (
        <ArchiveView
          archive={archive}
          viewing={viewing}
          setViewing={setViewing}
          onBack={() => { setViewing(null); setScreen("intro"); }}
        />
      )}
      <MiniGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
      <ModalDialog
        open={!!newLife}
        className="confirm-sheet"
        title={t(newLife?.ask === "unarchived" ? "nlTitleUnarchived" : "nlTitleRunning", lang)}
        onCancel={dismissNewLife}
        actions={
          <>
            <button type="button" className="guide-next" onPointerDown={dismissFromPointer} onClick={(event) => event.preventDefault()}>
              {t("nlCancel", lang)}
            </button>
            {newLife?.ask === "unarchived" ? (
              <button type="button" className="guide-skip" onClick={retryArchive}>
                {t("nlRetryArchive", lang)}
              </button>
            ) : null}
            <button
              type="button"
              className="guide-danger"
              onClick={() => {
                const origin = newLife?.origin;
                if (!origin) return;
                requestAnimationFrame(() => startNewLife(origin, true));
              }}
            >
              {t("nlConfirm", lang)}
            </button>
          </>
        }
      >
        <p>
          {newLife?.ask === "unarchived"
            ? tf("nlBodyUnarchived", { name: player?.name ?? "" }, lang)
            : tf("nlBodyRunning", { name: player?.name ?? "", seasons: seasonsText(player?.seasonHistory.length ?? 0, lang) }, lang)}
        </p>
        <p>{t("nlKeepArchive", lang)}</p>
        {newLife?.error ? <p className="confirm-error" role="alert">{newLife.error}</p> : null}
      </ModalDialog>
      </div>
      <SideRail side="right" lang={lang} placeholder={t("adReserved", lang)} />
      <div className="ad-foot">
        <div className="totem-row">
          <InstagramLink lang={lang} />
          <p className="totem-credit">Powered by Totem</p>
          <SoonSocials lang={lang} />
        </div>
      </div>
    </div>
  );
}

function seasonsText(n: number, lang: string) {
  if (lang === "en") return n === 1 ? "1 season played" : `${n} seasons played`;
  if (lang === "es" || lang === "zh") return seasonsPlayedLabel(n, lang);
  return n === 1 ? "1 stagione giocata" : `${n} stagioni giocate`;
}

function withOvr(text: string, before: number, after: number) {
  const b = Math.round(before);
  const a = Math.round(after);
  const d = a - b;
  if (d === 0) return tidyText(text);
  const sign = d > 0 ? "+" : "";
  return tidyText(`${text} Overall ${b} → ${a} (${sign}${d}).`);
}

function openPlayoff(s: PlayerState, round: number, opponent: Team): Pending {
  const label = playoffRounds(s)[round] || "Playoff";
  return { kind: "playoff", round, opponent, nerves: withPlayer(s, () => playoffNerves(s, label, opponent.name)) };
}

/**
 * Brings the waiting card into the diary viewport. "SCELTA IN ATTESA" and the title always start
 * below the header (the diary scroller sits under it, 8 px margin); when the whole card fits, it is
 * shown entirely with its answers 24 px above the door bar. A choice taller than the diary starts at
 * its top, so the question is read before the answers.
 */
function revealPending(el: HTMLElement) {
  const scroller = el.closest<HTMLElement>(".story-scroll");
  if (!scroller) {
    el.scrollIntoView({ behavior: "auto", block: "nearest" });
    return;
  }
  const TOP = 8;
  const BOTTOM = 24;
  const box = scroller.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const cur = scroller.scrollTop;
  // The door bar may overlap the diary's last pixels: measure up to the bar, not the scroller edge.
  const bar = document.querySelector<HTMLElement>(".door-bar")?.getBoundingClientRect();
  const view = bar && bar.top > box.top && bar.top < box.bottom ? bar.top - box.top : scroller.clientHeight;
  const top = r.top - box.top + cur;
  const bottom = r.bottom - box.top + cur;
  let target: number;
  if (bottom - top <= view - TOP - BOTTOM) {
    if (top - cur >= TOP && bottom - cur <= view - BOTTOM) return;
    target = bottom + BOTTOM - view;
  } else {
    // Too tall for the diary. A choice starts at its kicker (question first); a "carry on" card
    // (season recap, draft call) keeps all its buttons above the bar instead — the main one and the
    // Anno / Lega chips under it — so no button is left cut in half by the bar.
    const buttons = [...el.querySelectorAll<HTMLElement>("button")];
    const lowest = buttons.length ? Math.max(...buttons.map((b) => b.getBoundingClientRect().bottom)) : null;
    const choice = !!el.querySelector(".pending-kicker");
    target = !choice && lowest !== null ? lowest - box.top + cur + BOTTOM - view : top - TOP;
  }
  // scrollTop snaps to whole pixels: round up so the 24 px never become 23.6.
  scroller.scrollTop = Math.max(0, Math.ceil(target));
}

function teamRecord(row: SeasonRow) {
  const snap = row.league;
  if (snap) {
    const t = [...snap.east, ...snap.west, ...snap.euro].find((x) => x.abbr === row.teamAbbr);
    if (t) return { w: t.w, l: t.l, seed: t.seed, conf: t.conf };
  }
  return { w: row.wins, l: row.losses, seed: row.seed, conf: row.conf };
}

function DraftView({
  player,
  onPick,
  onStart,
}: {
  player: PlayerState;
  onPick: (i: number) => void;
  onStart: () => void;
}) {
  const lang = useLang();
  if (player.round >= allDraftRounds().length) {
    return (
      <section className="fade-in">
        <div className="text-[13px] text-wood mb-1">{t("profileReady", lang)}</div>
        <h2 className="page-title">{t("playerReady", lang)}</h2>
        <p className="text-muted text-[14px] mb-4">
          {tf("playerReadyLede", { name: player.name, role: roleLabel(player.role, lang) }, lang)}
        </p>
        <AttrBars attrs={player.attrs} />
        <button className="primary-btn mt-6" onClick={onStart}>
          {t("startCareer", lang)}
        </button>
      </section>
    );
  }
  const r = allDraftRounds()[player.round]!;
  const hand = player.draftHand.length ? player.draftHand : r.cards.slice(0, 3);
  const total = allDraftRounds().length;
  return (
    <section className="fade-in">
      <div className="text-[13px] text-wood mb-1">{tf("draftRound", { n: player.round + 1, total }, lang)}</div>
      <div className="draft-pips" aria-hidden="true">
        {allDraftRounds().map((_, i) => (
          <span key={i} className={i < player.round ? "done" : i === player.round ? "now" : ""} />
        ))}
      </div>
      <h2 className="page-title">{nx(r.label, lang)}</h2>
      <p className="text-muted text-[14px] mb-4">{nx(r.prompt, lang)} {t("draftThree", lang)}</p>
      <div className="flex flex-col gap-2.5">
        {hand.map((c, i) => {
          const shown = scaledDraftCard(player.role, c);
          return (
            <button
              key={c.name}
              className="draft-card"
              style={{ animationDelay: `${i * 70}ms` }}
              onClick={() => onPick(i)}
            >
              <div className="font-display text-[19px] font-semibold">{nx(c.name, lang)}</div>
              <div className="text-[13px] text-muted leading-snug">{nx(c.desc, lang)}</div>
              <div className="text-[12.5px] text-wood mt-1">
                {shown.primary.delta > 0 ? "+" : ""}
                {shown.primary.delta.toFixed(0)} {attrLabel(shown.primary.key, lang)}
                {shown.secondary.map((sec) => `, ${sec.delta > 0 ? "+" : ""}${sec.delta.toFixed(0)} ${attrLabel(sec.key, lang)}`).join("")}
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5 mt-4 pt-3.5 border-t border-line">
        {(Object.keys(ATTR_LABELS) as AttrKey[]).map((k) => (
          <span key={k} className="text-[11px] text-muted bg-panel border border-line px-2 py-1 rounded-sm">
            {attrLabel(k, lang)} <b className="text-chalk">{player.attrs[k].toFixed(0)}</b>
          </span>
        ))}
      </div>
    </section>
  );
}

/* A double tap is two clicks: the first one decides. When the decision has no hold (a lost playoff
   round, for one) the next card mounts under the finger and the second click (detail 2) would answer
   it too. Keyboard activation has detail 0 and a fresh tap detail 1, so only that repeat is dropped. */
function swallowRepeatTap(event: ReactMouseEvent<HTMLDivElement>) {
  if (event.detail > 1) {
    event.stopPropagation();
    event.preventDefault();
  }
}

function CareerView(props: {
  player: PlayerState;
  tab: Tab;
  setTab: (t: Tab) => void;
  log: LogEntry[];
  chips: Record<string, string[]>;
  pending: Pending | null;
  locked: boolean;
  chartData: { age: number; overall?: number; curva: number }[];
  onPath: (p: "NCAA" | "Europa" | "G-League") => void;
  onCall: () => void;
  onStory: (o: Opt) => void;
  onRecap: (q: boolean) => void;
  onPlayoff: (i: number) => void;
  onOffer: (o: MarketOffer) => void;
  onTrade: (go: boolean) => void;
  onForcedTradeAck: () => void;
  onRetire: (extra: boolean) => void;
  saveMissed: boolean;
}) {
  const lang = useLang();
  const { player, tab, setTab, pending } = props;
  const [fullLog, setFullLog] = useState(false);
  const logShown = fullLog || props.log.length <= 24 ? props.log : props.log.slice(-24);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const [compact, setCompact] = useState(false);
  const [yearFocus, setYearFocus] = useState<number | null>(null);
  const sheetOpen = tab !== "log";
  /* Badge on Storia and "Scelta in attesa · Torna" only for a real open choice. The season recap
     ("Prossima stagione") and the draft call are a continue button, not a choice; a card already
     answered and held on screen (locked) is not waiting either. */
  const choiceWaiting = !!pending && !props.locked && pending.kind !== "recap" && pending.kind !== "call";
  /* A full header can leave the diary just overflowing. Scrolling then shrinks the header, the
     diary fits, scroll snaps back, the header grows again: the waiting answers keep moving.
     Compact for any pending card (choice, recap, or hold) so the header height stays put and
     the decision has room. */
  const chromeCompact = compact || !!pending;

  /* "New" dots: a door lights up only when its content really changed since it was last opened.
     Signatures start at the current career, so a reload or a fresh career shows no dots. Memory only:
     nothing new is stored. */
  const signatures: Record<Exclude<Tab, "log">, string> = {
    // A new season starting counts too (2027-28 begins and Anno has not been opened since); before
    // the first completed season Anno has nothing to show, so no dot.
    season: player.seasonHistory.length ? `${player.seasonHistory.length}|${player.season}` : "0",
    league: `${player.seasonHistory.length}|${player.championLog?.length ?? 0}|${player.currentLeague?.yearLabel ?? ""}`,
    career: `${player.devLog.length}|${player.milestones.length}|${player.seasonHistory.reduce((n, r) => n + r.awards.length, 0)}`,
  };
  const [seen, setSeen] = useState(() => ({ ...signatures }));
  // Opening a door turns its dot off (state adjusted during render, no effect round-trip).
  if (tab !== "log" && seen[tab] !== signatures[tab]) setSeen({ ...seen, [tab]: signatures[tab] });
  const fresh: Partial<Record<Tab, boolean>> = {
    season: seen.season !== signatures.season,
    league: seen.league !== signatures.league,
    career: seen.career !== signatures.career,
  };

  function goTab(next: Tab, season?: number) {
    if (next === "season") setYearFocus(typeof season === "number" ? season : null);
    if (next === tab) return;
    const from = CAREER_DOORS.indexOf(tab);
    const to = CAREER_DOORS.indexOf(next);
    setTab(next);
    // Same record as before (tab + direction); the swipe hint is retired, so it stays "seen".
    saveSwipe({ tab: next, dir: to >= from ? "next" : "prev", hint: true });
  }
  const goRef = useRef(goTab);
  useLayoutEffect(() => {
    goRef.current = goTab;
  });
  // Stable across renders, so the memoised diary cards do not re-render with every scroll.
  const openDoor = useMemo<OpenDoor>(() => (next, opts) => goRef.current(next, opts?.season), []);

  // Closing a sheet leaves the diary exactly where it was: Storia never unmounts, its scroll stays.
  // Focus goes back to the Storia door so the keyboard continues from the bar.
  const prevTab = useRef(tab);
  useEffect(() => {
    const was = prevTab.current;
    prevTab.current = tab;
    if (was !== "log" && tab === "log") {
      const active = document.activeElement;
      if (!active || active === document.body || !active.isConnected) {
        document.querySelector<HTMLElement>(".door-bar [data-door='log']")?.focus({ preventScroll: true });
      }
    }
  }, [tab]);

  function backToPending() {
    goTab("log");
    requestAnimationFrame(() => {
      const el = storyRef.current?.querySelector<HTMLElement>("[data-pending]");
      if (!el) return;
      revealPending(el);
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    });
  }

  function onStoryScroll() {
    const y = storyRef.current?.scrollTop ?? 0;
    // Hysteresis so the header does not flicker at the threshold.
    setCompact((c) => (c ? y > 8 : y > 40));
  }

  const nba = player.league !== "EuroLega";
  const lastRow = player.seasonHistory[player.seasonHistory.length - 1];
  const sheetTitle =
    tab === "season" ? t("yearSheetTitle", lang) : tab === "league" ? t(nba ? "leagueSheetNba" : "leagueSheetEuro", lang) : t("lifeSheetTitle", lang);

  return (
    <DoorContext.Provider value={openDoor}>
    <div
      className={`career-view${sheetOpen ? " is-sheet-open" : ""}`}
      style={{ ["--team" as string]: player.team.color }}
    >
      <div className="career-stage">
        <div className={`career-chrome${chromeCompact ? " is-compact" : ""}`} inert={sheetOpen}>
          {props.saveMissed ? (
            <p className="save-miss" role="alert">{t("saveMiss", lang)}</p>
          ) : null}
          <div className="hud-row" style={{ boxShadow: `inset 0 -2px 0 ${player.team.color}` }}>
            <div className="min-w-0 flex-1 flex items-center gap-3">
              <span className="hud-mark"><TeamMark team={player.team} size={52} number={player.number} /></span>
              <div className="min-w-0 flex-1">
                <div className="hud-name-row">
                  <span className="hud-name font-display truncate">{nx(player.name, lang)}</span>
                  <span className="hud-year-inline tabular">{getSeasonDisplayLabel(player.season || 1)}</span>
                </div>
                <div className="hud-meta">
                  <FlagMark nation={player.nationality} size={24} />
                  <span>{roleLabel(player.role, lang)}</span>
                  <span className="hud-age">{tf("ageYears", { n: player.age }, lang)}</span>
                  <span className="hud-year">{getSeasonDisplayLabel(player.season || 1)}</span>
                </div>
                <div className="hud-club">
                  <TeamCrest team={player.team} size={16} />
                  <span>
                    {clubLine(player, lang)}
                  </span>
                </div>
              </div>
            </div>
            <div
              className="text-center ovr-orb shrink-0"
              style={{ boxShadow: `0 8px 22px color-mix(in oklab, ${player.team.color} 28%, transparent)` }}
            >
              <div className="font-display text-[22px] text-wood leading-none tabular ovr-orb-num" key={displayOverall(player.overall)}>
                {displayOverall(player.overall)}
              </div>
              <div className="ovr-orb-cap text-[9px] text-muted tracking-wider mt-0.5">OVR</div>
            </div>
          </div>
        </div>

        <div
          ref={storyRef}
          className="story-scroll"
          role="region"
          aria-label={t("tabLog", lang)}
          tabIndex={0}
          inert={sheetOpen}
          onScroll={onStoryScroll}
        >
          <div className="pt-3.5">
            {!fullLog && props.log.length > 24 && (
              <button type="button" className="ghost-btn mb-3" onClick={() => setFullLog(true)}>
                {t("showFullLog", lang)}
              </button>
            )}
            {logShown.map((e) => (
              <LogBlock key={e.id} e={e} chips={props.chips[e.id]} />
            ))}
            {pending && (
              <div
                data-pending
                className={props.locked ? "pending-beat is-held" : "pending-beat"}
                onClickCapture={swallowRepeatTap}
              >
                {pending.kind !== "recap" && pending.kind !== "call" ? (
                  <p className="pending-kicker" aria-hidden="true">{t("pendingChoice", lang)}</p>
                ) : null}
                <PendingBlock
                  player={player}
                  pending={pending}
                  onPath={props.onPath}
                  onCall={props.onCall}
                  onStory={props.onStory}
                  onRecap={props.onRecap}
                  onPlayoff={props.onPlayoff}
                  onOffer={props.onOffer}
                  onTrade={props.onTrade}
                  onForcedTradeAck={props.onForcedTradeAck}
                  onRetire={props.onRetire}
                />
              </div>
            )}
          </div>
        </div>

        {sheetOpen ? (
          <DoorSheet
            id={tab}
            title={sheetTitle}
            sub={
              tab === "league" && lastRow ? (
                <>{lastRow.yearLabel} · <b>{t("seasonLatestDone", lang)}</b></>
              ) : undefined
            }
            onClose={() => goTab("log")}
            pending={choiceWaiting}
            onBackToPending={backToPending}
          >
            {tab === "season" ? (
              <SeasonSheet key={`${player.seasonHistory.length}-${yearFocus ?? "last"}`} player={player} focus={yearFocus} />
            ) : tab === "league" ? (
              <LeaguePanel player={player} />
            ) : (
              <div>
                <LifeRead player={player} />
                <StatsTab player={player} chartData={props.chartData} />
                <ReviewTab player={player} />
              </div>
            )}
          </DoorSheet>
        ) : null}
      </div>

      <DoorBar tab={tab} onDoor={(id) => goTab(id)} pendingCount={choiceWaiting ? 1 : 0} fresh={fresh} />
    </div>
    </DoorContext.Provider>
  );
}

const LogBlock = memo(function LogBlock({ e, chips }: { e: LogEntry; chips?: string[] }) {
  const lang = useLang();
  if (e.kind === "narrative") {
    return (
      <div className="mb-4">
        <p className="text-[14.5px] text-muted leading-relaxed italic">{nx(e.body, lang)}</p>
      </div>
    );
  }
  if (e.kind === "recap" && e.row) {
    return <RecapSummary row={e.row} result={e.result} />;
  }
  const cls = [
    e.extraClass === "title-win"
      ? "title-win playoff beat-wow stake-gold"
      : e.extraClass === "market-move"
        ? "market market-move beat-major"
        : e.extraClass === "playoff"
          ? "playoff beat-major"
          : e.extraClass === "offseason"
            ? "offseason"
            : e.extraClass === "market"
              ? "market beat-major"
              : e.kind === "recap"
                ? "recap"
                : e.kind === "decision"
                  ? "beat-important"
                  : "",
  ].join(" ");
  return (
    <div className={`log-card ${cls}`}>
      {e.extraClass === "title-win" && <p className="title-kicker">{t("finalChampion", lang)}</p>}
      {e.title && <h3 className="text-xl mb-1">{nx(e.title, lang)}</h3>}
      {e.body && <p className="text-[13.5px] text-muted mb-2">{nx(e.body, lang)}</p>}
      {e.chosen && <p className="text-[13px] text-chalk">{tf("choiceMade", { x: nx(e.chosen, lang) }, lang)}</p>}
      {chips && chips.length > 0 && (
        <p className="delta-row" aria-live="polite">
          {chips.map((chip) => (
            <span key={chip} className="delta-chip">{chipLabel(chip, lang)}</span>
          ))}
        </p>
      )}
      {e.series && <SeriesStrip series={e.series} />}
      {e.result && (
        <p className={e.extraClass === "title-win" ? "focus-line mt-2" : "text-[13.5px] text-wood italic mt-2"}>
          {nx(e.result, lang)}
        </p>
      )}
    </div>
  );
});

function SeriesStrip({ series }: { series: SeriesResult }) {
  const lang = useLang();
  const singleGame = series.games.length === 1;
  const game = series.games[0];
  return (
    <div className="series-strip">
      <div className="series-score">
        {singleGame && game ? `${game.us}-${game.them}` : `${series.wins}-${series.losses}`} · {t(singleGame ? (series.won ? "gameWon" : "gameLost") : (series.won ? "seriesWon" : "seriesLost"), lang)} vs {series.opponent.abbr}
      </div>
      <div className="series-games">
        {series.games.map((g) => (
          <span key={g.n} className={g.win ? "gw" : "gl"}>
            G{g.n} {g.us}-{g.them}
          </span>
        ))}
      </div>
    </div>
  );
}

function PendingBlock(props: {
  player: PlayerState;
  pending: Pending;
  onPath: (p: "NCAA" | "Europa" | "G-League") => void;
  onCall: () => void;
  onStory: (o: Opt) => void;
  onRecap: (q: boolean) => void;
  onPlayoff: (i: number) => void;
  onOffer: (o: MarketOffer) => void;
  onTrade: (go: boolean) => void;
  onForcedTradeAck: () => void;
  onRetire: (extra: boolean) => void;
}) {
  const { pending, player } = props;
  const lang = useLang();
  if (pending.kind === "path") {
    return (
      <Decision
        title={t("pathTitle", lang)}
        sub={t("pathSub", lang)}
        options={[
          { label: t("pathNcaa", lang), detail: t("pathNcaaDetail", lang), run: () => props.onPath("NCAA") },
          { label: t("pathEuro", lang), detail: t("pathEuroDetail", lang), run: () => props.onPath("Europa") },
          { label: t("pathGl", lang), detail: t("pathGlDetail", lang), run: () => props.onPath("G-League") },
        ]}
      />
    );
  }
  if (pending.kind === "call") {
    return (
      <div className="log-card beat-important" data-pending>
        <p className="text-[13px] text-wood mb-1">{t("theCall", lang)}</p>
        <h3 className="text-xl mb-2">{tf("pickN", { n: pending.pick }, lang)}</h3>
        <div className="flex items-center gap-3 mb-3">
          <TeamMark team={player.team} size={56} number={player.number} />
          <div>
            <p className="font-display text-[18px]">{player.team.name}</p>
            <p className="text-[13px] text-muted">{tf("overallN", { n: displayOverall(player.overall) }, lang)}</p>
          </div>
        </div>
        <p className="feel-line">{nx(pending.flavor, lang)}</p>
        <button className="primary-btn mt-4" onClick={props.onCall}>
          {t("enterGym", lang)}
        </button>
      </div>
    );
  }
  if (pending.kind === "story") {
    return (
      <Decision
        cls={isHighStakesPresentation({ title: pending.title }) ? "vignette beat-important stake-gold" : undefined}
        title={pending.title}
        sub={pending.subtitle}
        options={pending.options.map((o) => ({
          label: o.label,
          detail: o.detail,
          run: () => props.onStory(o),
        }))}
      />
    );
  }
  if (pending.kind === "recap") {
    return (
      <RecapCard
        row={pending.row}
        qualified={pending.qualified}
        awardNote={pending.awardNote}
        door={pending.door}
        onGo={() => adBreakAtSeasonEnd(() => props.onRecap(pending.qualified))}
      />
    );
  }
  if (pending.kind === "playoff") {
    const label = playoffRounds(player)[pending.round] || "Playoff";
    const choices = playoffChoicesFor(player, pending.round);
    const snap = player.currentLeague;
    const oppRow: StandingRow | undefined = snap
      ? [...snap.east, ...snap.west, ...snap.euro].find((r) => r.abbr === pending.opponent.abbr)
      : undefined;
    const seed = player.playoff?.seed;
    const oppSeed = oppRow?.seed;
    const genuineFinals = isGenuineFinalsRound(label);
    return (
      <div className={`log-card playoff ${genuineFinals ? "finals beat-wow stake-gold" : "beat-major"}`} data-pending>
        {label === NBA_FINALS_LABEL && <p className="eyebrow">{t("bestOfSeven", lang)}</p>}
        <h3 className="text-xl mb-2">{roundLabel(label, lang)}</h3>
        {oppRow ? (
          <TeamDossier row={oppRow} />
        ) : (
          <div className="flex items-center gap-3 mb-3">
            <TeamMark team={pending.opponent} size={56} />
            <div>
              <p className="text-[13px] text-muted">
                {seed ? seedLabel(seed, lang) : "Playoff"} vs {oppSeed ? seedLabel(oppSeed, lang) : ""} {pending.opponent.name}
              </p>
            </div>
          </div>
        )}
        <p className="feel-line">
          {nx(pending.nerves, lang)}
        </p>
        <div className="choice-list flex flex-col gap-2">
          {choices.map((c, i) => (
            <button key={c.label} className="choice-btn" onClick={() => props.onPlayoff(i)}>
              <span className="font-display font-semibold text-base text-chalk">{nx(c.label, lang)}</span>
              <span className="text-[12.5px] text-muted">{nx(c.detail, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (pending.kind === "fa") {
    return (
      <div className="log-card market beat-major">
        <h3 className="text-[20px] mb-1">{t("summerMarket", lang)}</h3>
        <p className="text-[13.5px] text-muted mb-3">
          {nx(pending.desk, lang)}
        </p>
        <div className="choice-list flex flex-col gap-2">
          {pending.offers.map((o) => (
            <button
              key={o.id}
              className={`choice-btn offer-btn ${o.kind === "extension" ? "ext" : ""}`}
              style={{ ["--club" as string]: o.team.color }}
              onClick={() => props.onOffer(o)}
            >
              <span className="flex items-center gap-2.5">
                <TeamMark team={o.team} size={40} />
                <span>
                  <span className="font-display font-semibold text-[16px] block">
                    {o.kind === "extension" ? t("offerExtension", lang) : o.kind === "ring" ? t("offerRing", lang) : o.kind === "max" ? t("offerMax", lang) : ""}
                    {o.team.name}
                  </span>
                  <span className="text-[12.5px] text-wood">
                    ${o.annualM}M × {o.years === 1 ? t("contractYear", lang) : tf("contractYears", { n: o.years }, lang)} · {o.team.city}
                  </span>
                </span>
              </span>
              <span className="text-[12.5px] text-muted">{nx(o.pitch, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (pending.kind === "trade") {
    const from = player.team;
    const to = pending.team;
    return (
      <div className="log-card market beat-major" data-pending>
        <p className="title-kicker">{t("market", lang)}</p>
        <h3 className="text-[20px] mb-2">{t("tradeRumors", lang)}</h3>
        <div className="transfer-strip" aria-hidden>
          <TeamMark team={from} size={52} number={player.number} />
          <span className="transfer-arrow">→</span>
          <TeamMark team={to} size={52} number={player.number} />
        </div>
        <p className="feel-line">{contextualText(pending.pitch, lang, {rivalName: player.rivalName})}</p>
        <div className="choice-list flex flex-col gap-2">
          <button className="choice-btn offer-btn" style={{ ["--club" as string]: to.color }} onClick={() => props.onTrade(true)}>
            <span className="font-display font-semibold text-[16px] text-chalk">{tf("tradeAccept", { team: to.name }, lang)}</span>
            <span className="text-[12.5px] text-muted">{tf("tradeAcceptDetail", { city: to.city }, lang)}</span>
          </button>
          <button className="choice-btn" onClick={() => props.onTrade(false)}>
            <span className="font-display font-semibold text-[16px] text-chalk">{tf("tradeRefuse", { team: from.name }, lang)}</span>
            <span className="text-[12.5px] text-muted">{t("tradeRefuseDetail", lang)}</span>
          </button>
        </div>
      </div>
    );
  }
  if (pending.kind === "trade-notice") {
    const from = clubByName(pending.from);
    return (
      <div className="log-card market market-move beat-major" data-pending>
        <p className="title-kicker">{t("market", lang)}</p>
        <h3 className="text-xl mb-2">{t("tradeDone", lang)}</h3>
        <div className="transfer-strip">
          {from ? <TeamMark team={from} size={52} /> : <span className="text-[13px] text-muted">{pending.from}</span>}
          <span className="transfer-arrow">→</span>
          <TeamMark team={pending.team} size={56} number={player.number} />
        </div>
        <p className="feel-line">{t("tradeForced", lang)} {contextualText(pending.pitch, lang, {rivalName: player.rivalName})}</p>
        <button className="primary-btn mt-4" onClick={props.onForcedTradeAck}>
          {t("tradeEnterLocker", lang)}
        </button>
      </div>
    );
  }
  if (pending.kind === "retire") {
    return (
      <Decision
        cls="beat-wow finale"
        title={t("retireTitle", lang)}
        sub={t("retireSub", lang)}
        options={[
          { label: t("retirePlay", lang), detail: t("retirePlayDetail", lang), run: () => props.onRetire(true) },
          { label: t("retireNow", lang), detail: t("retireNowDetail", lang), run: () => props.onRetire(false) },
        ]}
      />
    );
  }
  return (
    <div className="log-card pending-beat">
      <h3 className="text-xl mb-1">{t("moveOn", lang)}</h3>
      <p className="text-[13.5px] text-muted mb-2">{t("moveOnSub", lang)}</p>
      <button className="primary-btn mt-2" onClick={props.onCall}>
        {t("continue", lang)}
      </button>
    </div>
  );
}

function Decision({
  title,
  sub,
  options,
  cls,
}: {
  title: string;
  sub: string;
  cls?: string;
  options: { label: string; detail: string; run: () => void }[];
}) {
  const lang = useLang();
  return (
    <div className={`log-card ${cls || "vignette beat-important"}`}>
      <h3 className="text-[20px] mb-1">{nx(title, lang)}</h3>
      <p className="feel-line">{nx(sub, lang)}</p>
      <div className="choice-list flex flex-col gap-2">
        {options.map((o) => (
          <button key={o.label} className="choice-btn" onClick={o.run}>
            <span className="font-display font-semibold text-[16px] text-chalk">{nx(o.label, lang)}</span>
            <span className="text-[12.5px] text-muted">{nx(o.detail, lang)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** "Scheda in Anno · Premi in Lega": the diary points at the doors instead of repeating them. */
function RecapDoors({ season }: { season: number }) {
  const lang = useLang();
  const openDoor = useOpenDoor();
  if (!openDoor) return null;
  return (
    <p className="recap-doors">
      <button type="button" className="recap-door" onClick={() => openDoor("season", { season })}>
        {t("recapYearChip", lang)}
      </button>
      <button type="button" className="recap-door" onClick={() => openDoor("league")}>
        {t("recapAwardsChip", lang)}
      </button>
    </p>
  );
}

function RecapCard({
  row,
  qualified,
  awardNote,
  door,
  onGo,
}: {
  row: SeasonRow;
  qualified: boolean;
  awardNote: string;
  door: string;
  onGo: () => void;
}) {
  const lang = useLang();
  const rec = teamRecord(row);
  const mvpCard = isHighStakesPresentation({ awards: row.awards });
  // Full numbers live in Anno, awards and the Rookie race in Lega: the season-end card keeps one
  // compact line of stats and points at the two doors.
  return (
    <div className={`log-card recap ${qualified ? "in" : "out"}${mvpCard ? " stake-gold" : ""}`}>
      <h3 className="recap-head text-xl mb-0.5">
        {tf("seasonN", { n: row.season }, lang)} · {getSeasonDisplayLabel(row.season)}
      </h3>
      <p className="recap-meta text-[12px] text-muted mb-2">
        <TeamCrest team={{ abbr: row.teamAbbr, color: row.teamColor, secondary: row.teamSecondary || row.teamColor }} size={16} />
        {" "}
        <span>
          {tf("ageYears", { n: row.age }, lang)} · {row.team} · {rec.w}-{rec.l}
          {rec.seed ? ` · ${seedConfLabel(rec.seed, rec.conf, lang)}` : ""} · OVR {displayOverall(row.overall)}
        </span>
      </p>
      <div className="totals-strip mb-2">
        {[
          [fmtDec(row.ppg, lang), "PPG"],
          [fmtDec(row.rpg, lang), "RPG"],
          [fmtDec(row.apg, lang), "APG"],
        ].map(([v, l]) => (
          <div key={l} className="totals-cell">
            <div className="tv">{v}</div>
            <div className="tl">{l}</div>
          </div>
        ))}
      </div>
      {!row.awards.length && awardNote ? (
        <p className="recap-award text-[13px] text-muted mb-2 italic">{nx(awardNote, lang)}</p>
      ) : null}
      {row.mood && (
        <p className="recap-mood feel-line">{contextualText(row.mood, lang, {age: row.age})}</p>
      )}
      <p className="recap-door-line feel-line door">{nx(door, lang)}</p>
      <button className="recap-go ghost-btn" onClick={onGo}>
        {t(qualified ? "enterPlayoffs" : "nextSeason", lang)}
      </button>
      {/* After the main action: the season card's first button is always "carry on". */}
      <RecapDoors season={row.season} />
    </div>
  );
}

function RecapSummary({ row, result }: { row: SeasonRow; result?: string }) {
  const lang = useLang();
  const rec = teamRecord(row);
  return (
    <div className="log-card recap recap-line">
      <div className="recap-line-head">
        <h3 className="text-[16px]">
          {tf("seasonN", { n: row.season }, lang)} · {getSeasonDisplayLabel(row.season)}
        </h3>
        <span className="text-[12px] text-muted tabular">
          {rec.w}-{rec.l}
          {rec.seed ? ` · ${seedConfLabel(rec.seed, rec.conf, lang)}` : ` · ${t("outOfPlayoffs", lang)}`}
        </span>
      </div>
      <RecapDoors season={row.season} />
      {row.mood && <p className="feel-line">{contextualText(row.mood, lang, {age: row.age})}</p>}
      {result && <p className="text-[13px] text-muted italic">{nx(result, lang)}</p>}
    </div>
  );
}

function StatMini({ l, v }: { l: string; v: string }) {
  return (
    <div className="bg-panel-2 rounded py-1.5">
      <div className="font-display text-[15px] text-chalk">{v}</div>
      <div>{l}</div>
    </div>
  );
}

/** A series score is one readable token; surrounding prose may wrap normally. */
function SeriesScoreText({text}:{text:string}) {
  return <>{text.split(/(\d+-\d+)/g).map((part,i)=>/^\d+-\d+$/.test(part)?<span key={i} style={{whiteSpace:"nowrap"}}>{part}</span>:part)}</>;
}

function SeasonSheet({ player, focus }: { player: PlayerState; focus?: number | null }) {
  const history = player.seasonHistory;
  const lang = useLang();
  const openDoor = useOpenDoor();
  const latest = Math.max(0, history.length - 1);
  // Opens on the latest completed season (or the one a diary chip asked for). The sheet remounts on
  // every open and when a season is added, so it never stays on an old year.
  const asked = typeof focus === "number" ? history.findIndex((h) => h.season === focus) : -1;
  const [idx, setIdx] = useState(asked >= 0 ? asked : latest);
  const row = history[Math.min(idx, latest)];
  if (!row) {
    return <p className="empty-hint pt-3">{t("seasonEmpty", lang)}</p>;
  }
  const rec = teamRecord(row);
  const snap = row.league;
  const isLatest = idx >= latest;
  const roy = row.season === 1 && snap?.royRace?.length
    ? [...snap.royRace].sort((a, b) => b.score - a.score).findIndex((c) => c.isPlayer) + 1
    : 0;
  return (
    <div className="pt-1 fade-in">
      <div className="year-stepper" role="group" aria-label={t("tabYear", lang)}>
        <button
          type="button"
          className="year-step"
          aria-label={t("seasonPrev", lang)}
          disabled={idx <= 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <div className="year-now" aria-live="polite">
          <span className="tabular">{getSeasonDisplayLabel(row.season)}</span>
          {isLatest ? <b>{t("seasonLatest", lang)}</b> : null}
        </div>
        <button
          type="button"
          className="year-step"
          aria-label={t("seasonNext", lang)}
          disabled={isLatest}
          onClick={() => setIdx((i) => Math.min(latest, i + 1))}
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex items-center gap-3 mb-3">
        <TeamMark
          team={{ abbr: row.teamAbbr, color: row.teamColor, secondary: row.teamSecondary || row.teamColor }}
          size={56}
          number={player.number}
        />
        <div>
          <h3 className="font-display text-[22px]">{row.team}</h3>
          <p className="text-[13px] text-muted">
            {rec.w}-{rec.l}
            {rec.seed ? ` · ${seedConfLabel(rec.seed, rec.conf, lang)}` : ` · ${t("outOfPlayoffs", lang)}`} · OVR {displayOverall(row.overall)}
          </p>
        </div>
      </div>
      <div className="totals-strip mb-3">
        {[
          [fmtDec(row.ppg, lang), "PPG"],
          [fmtDec(row.rpg, lang), "RPG"],
          [fmtDec(row.apg, lang), "APG"],
        ].map(([v, l]) => (
          <div key={l} className="totals-cell">
            <div className="tv">{v}</div>
            <div className="tl">{l}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] text-muted mb-3">
        <StatMini l="GP" v={String(row.gp)} />
        <StatMini l="MIN" v={fmtDec(row.min, lang)} />
        <StatMini l="PER" v={fmtDec(row.per, lang)} />
        <StatMini l="TS%" v={fmtDec(row.ts * 100, lang)} />
        <StatMini l="STL" v={fmtDec(row.spg, lang)} />
        <StatMini l="BLK" v={fmtDec(row.bpg, lang)} />
        <StatMini l="FG%" v={fmtDec(row.fg * 100, lang)} />
        <StatMini l="3P%" v={fmtDec(row.tp * 100, lang)} />
        <StatMini l="+/-" v={`${row.plusMinus > 0 ? "+" : ""}${fmtDec(row.plusMinus, lang)}`} />
      </div>
      <p className="stat-legend">{t("statLegend", lang)}</p>
      {isLatest ? (
        <div className="year-facts">
          {contractLine(player, lang) ? (
            <div>
              <span>{t("yearContract", lang)}</span>
              <b>{contractLine(player, lang)}</b>
            </div>
          ) : null}
          <div>
            <span>{t("yearAge", lang)}</span>
            <b>{tf("ageYears", { n: player.age }, lang)}</b>
          </div>
          <div>
            <span>{t("yearRole", lang)}</span>
            <b>{roleLabel(player.role, lang)}</b>
          </div>
        </div>
      ) : null}
      <details className="adv-stats">
        <summary>{t("advStats", lang)}</summary>
      {(() => {
        const adv = advancedOf(row);
        const def = defensiveMarks(row);
        return (
          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] text-muted mb-3">
            <StatMini l="USG%" v={fmtDec(adv.usg, lang)} />
            <StatMini l="AST%" v={fmtDec(adv.astPct, lang)} />
            <StatMini l="REB%" v={fmtDec(adv.rebPct, lang)} />
            <StatMini l="eFG%" v={fmtDec(adv.efg * 100, lang)} />
            <StatMini l="TOV%" v={fmtDec(adv.tovPct, lang)} />
            <StatMini l="STL%" v={fmtDec(def.stlPct, lang)} />
            <StatMini l="BLK%" v={fmtDec(def.blkPct, lang)} />
            <StatMini l="DWS" v={fmtDec(def.dws, lang)} />
            <StatMini l="DBPM" v={`${def.dbpm > 0 ? "+" : ""}${fmtDec(def.dbpm, lang)}`} />
            <StatMini l="BPM" v={`${adv.bpm > 0 ? "+" : ""}${fmtDec(adv.bpm, lang)}`} />
            <StatMini l="WS" v={fmtDec(adv.ws, lang)} />
            <StatMini l="VORP" v={`${adv.vorp > 0 ? "+" : ""}${fmtDec(adv.vorp, lang)}`} />
          </div>
        );
      })()}
      </details>
      {roy > 0 && isLatest && player.season === 1 && player.league !== "EuroLega" && openDoor ? (
        <button type="button" className="door-link" onClick={() => openDoor("league")}>
          <span>
            <b>{awardDisplay("Rookie of the Year", lang)}</b>
            <em>{tf("royPointer", { n: roy }, lang)}</em>
          </span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      ) : null}
      {row.seriesLog && row.seriesLog.length > 0 && (
        <>
          <h4 className="stats-heading">{t("playoffPath", lang)}</h4>
          {row.seriesLog.map((s) => {
            const oppSnap = snap ? [...snap.east, ...snap.west, ...snap.euro].find((x) => x.abbr === s.opponent.abbr) : undefined;
            return (
              <div key={s.round} className="log-card playoff">
                {oppSnap ? <TeamDossier row={oppSnap} compact /> : (
                  <div className="flex items-center gap-2 mb-1">
                    <TeamMark team={s.opponent} size={36} />
                    <div>
                      <b className="font-display">{roundLabel(s.label, lang)}</b>
                      <p className="text-[12px] text-muted">
                        vs {seedLabel(s.opponentSeed, lang)} {s.opponent.name}
                      </p>
                    </div>
                  </div>
                )}
                <p className="text-[12px] text-muted mt-2">{roundLabel(s.label, lang)}</p>
                <SeriesStrip series={s} />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

const StatsTab = memo(function StatsTab({
  player,
  chartData,
}: {
  player: PlayerState;
  chartData: { age: number; overall?: number; curva: number }[];
}) {
  const lang = useLang();
  return (
    <div className="pt-3 fade-in">
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          [formatCareerTotal(player.careerPoints, lang), t("statPoints", lang)],
          [formatCareerTotal(player.careerRebounds, lang), t("statRebounds", lang)],
          [formatCareerTotal(player.careerAssists, lang), t("statAssists", lang)],
        ].map(([v, l]) => (
          <div key={String(l)} className="bg-panel border border-line rounded p-3 text-center">
            <div className="font-display text-[24px] text-wood">{v}</div>
            <div className="text-[9.5px] text-muted tracking-wide">{l}</div>
          </div>
        ))}
      </div>
      <h4 className="font-display text-[19px] mb-2">{t("ovrCurve", lang)}</h4>
      <p className="text-[12px] text-muted mb-2">{t("ovrCurveCap", lang)}</p>
      <div className="h-44 bg-panel border border-line rounded p-2 mb-4">
        <LazyChunk
          load={loadCareerChart}
          pick={pickCareerChart}
          props={{ data: chartData }}
          label={t("chartName", lang)}
          fallback={<div className="grid h-full place-items-center text-xs text-muted" role="status">{t("chartLoading", lang)}</div>}
        />
      </div>
      <PersonalAwards title={t("lifeAwards", lang)} rows={player.seasonHistory} />
      <h4 className="font-display text-[19px] mb-2">{t("bySeason", lang)}</h4>
      {player.seasonHistory.length === 0 && <p className="text-muted text-[12.5px] italic">{t("noRows", lang)}</p>}
      {player.seasonHistory.map((r) => (
        <div key={r.season} className="flex justify-between gap-2 py-2 border-b border-line text-[13px]">
          <div>
            <div className="font-display text-[15px] text-chalk">
              {getSeasonDisplayLabel(r.season)} · OVR {displayOverall(r.overall)}
            </div>
            <div className="text-[11.5px] text-muted">
              {r.teamAbbr} · {tf("ageShort", { n: r.age }, lang)} · {teamRecord(r).w}-{teamRecord(r).l}
              {teamRecord(r).seed ? ` · ${seedLabel(teamRecord(r).seed!, lang)}` : ""} · {r.gp} GP
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-wood text-[15px]">
              {fmtDec(r.ppg, lang)}/{fmtDec(r.rpg, lang)}/{fmtDec(r.apg, lang)}
            </div>
            <span className="text-[10.5px] text-muted">
              <SeriesScoreText text={playoffResultLabel(r.playoff, lang) || "—"} />
              {r.awards.length ? ` · ${r.awards.map((a) => legacyAwardLabel(a, lang)).join(" · ")}` : ""}
            </span>
          </div>
        </div>
      ))}
      <h4 className="font-display text-[19px] mt-4 mb-2">{t("summerDev", lang)}</h4>
      {player.devLog.length === 0 && <p className="text-muted text-[12.5px] italic">{t("summerDevEmpty", lang)}</p>}
      {player.devLog.map((d) => (
        <div data-development-season={d.season} key={d.season + d.label} className="flex gap-2.5 py-1.5 text-[13px] border-b border-line">
          <span className="text-wood font-display min-w-[62px] shrink-0"><span className="block">{getSeasonDisplayLabel(d.season)}</span><small>{tf("seasonShort", { n: d.season }, lang)}</small></span>
          <span>
            {nx(d.label, lang)} — {developmentText(d, lang, player.seasonHistory.find(r=>r.season===d.season)?.age)} · {fmtDec(d.before, lang)}→{fmtDec(d.after, lang)}
          </span>
        </div>
      ))}
    </div>
  );
});

const ReviewTab = memo(function ReviewTab({ player }: { player: PlayerState }) {
  const hints = hiddenHints(player);
  const lang = useLang();
  return (
    <div className="pt-3 fade-in review-pane">
      <p className="text-[13px] text-muted mb-3">{t("reviewLede", lang)}</p>
      {hints.length > 0 && (
        <div className="log-card mb-4">
          <h4 className="font-display text-[18px] mb-2">{t("feelings", lang)}</h4>
          {hints.map((h, i) => (
            <p
              key={`${i}-${h.slice(0, 24)}`}
              className="review-hint text-[13.5px] text-muted italic mb-2 leading-relaxed"
              style={{ animationDelay: `${80 + i * 90}ms` }}
            >
              {nx(h, lang)}
            </p>
          ))}
        </div>
      )}
      {/* Past choices live only in the diary (Storia): no second list here. */}
      <h4 className="font-display text-[19px] mt-4 mb-2">{t("milestonesH", lang)}</h4>
      {player.milestones.length === 0 && <p className="text-muted italic text-[13px]">{t("noMilestones", lang)}</p>}
      {player.milestones.length > 0 && (
        <div className="life-timeline">
          {player.milestones.map((m, i) => (
            <div key={`${m.season}-${m.label}-${i}`} className="life-node">
              <i aria-hidden="true" />
              <div>
                <b>{getSeasonDisplayLabel(m.season)}</b>
                <span>{nx(legacyAwardLabel(m.label, lang), lang)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

function LifeRead({ player }: { player: PlayerState }) {
  const lang = useLang();
  const read = trajectoryOf(player.seasonHistory);
  const band = read.band > 0 ? ` ±${read.band}` : "";
  return (
    <div className="pt-3 fade-in">
      <div className="trajectory-read" data-confidence={read.confidence}>
        <b>
          {read.bestSoFar === null
            ? t("trajNone", lang)
            : tf("trajBest", { n: read.bestSoFar, band }, lang)}
        </b>
        <p>
          {read.confidence === "none"
            ? t("trajNoneNote", lang)
            : read.confidence === "early"
              ? t("trajEarly", lang)
              : read.confidence === "forming"
                ? t("trajForming", lang)
                : t("trajClear", lang)}
        </p>
      </div>
      <h4 className="font-display text-[19px] mb-2">{t("visibleAttrs", lang)}</h4>
      <div className="attr-block">
        <AttrBars attrs={player.attrs} />
      </div>
    </div>
  );
}

function AttrBars({ attrs }: { attrs: Record<AttrKey, number> }) {
  const lang = useLang();
  return (
    <div>
      {(Object.keys(ATTR_LABELS) as AttrKey[]).map((k) => (
        <div key={k} className="mb-2.5">
          <div className="flex justify-between text-[12.5px] text-muted mb-0.5">
            <span>{attrLabel(k, lang)}</span>
            <b className="text-chalk">{fmtDec(attrs[k], lang)}</b>
          </div>
          <div className="attr-bar-track">
            <div className="attr-bar-fill" style={{ width: `${attrs[k]}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function LegacyBlock({ entry }: { entry: ArchiveCareer }) {
  const lang = useLang();
  return (
    <LazyChunk
      load={loadLegacy}
      pick={pickLegacy}
      props={{ entry }}
      label={t("careerCardChunk", lang)}
      fallback={<div className="legacy-experience" aria-busy="true" style={{ minHeight: 520 }} />}
    />
  );
}

function ResultView({
  player,
  entry,
  onReplay,
  onArchive,
}: {
  player: PlayerState;
  entry: ArchiveCareer | null;
  onReplay: () => void;
  onArchive: () => void;
}) {
  const v = verdictOf(player);
  const p = palmares(player);
  const comment = careerCommentary(player);
  const hof = hofTier(player);
  const lang = useLang();
  const jerseys = useMemo(() => {
    const seen: { abbr: string; color: string; secondary: string; name: string }[] = [];
    for (const r of player.seasonHistory) {
      if (seen.some((t) => t.abbr === r.teamAbbr)) continue;
      seen.push({
        abbr: r.teamAbbr,
        color: r.teamColor,
        secondary: r.teamSecondary || r.teamColor,
        name: r.team,
      });
    }
    return seen;
  }, [player.seasonHistory]);
  // The archived entry is the source of truth; before it lands, the same builder runs on the player.
  const shown = useMemo(() => entry ?? withLegacyFacts(toArchive(player), player), [entry, player]);
  return (
    <section className="result-view finale-sheet">
      <div className={`result-card ${v.card}`}>
        <CourtMark number={23} size={72} brand />
        {jerseys.length > 0 ? (
          <div className="result-mark">
            <TeamMark team={jerseys[jerseys.length - 1]!} size={72} number={player.number} />
          </div>
        ) : null}
        <div className="eyebrow">
          {t("end", lang)}
          {player.simulated ? ` · ${t("simulated", lang)}` : ""} · {difficultyFace(diffOf(player).id, lang).label}
        </div>
        <h2 className="page-title text-chalk">{nx(v.verdict, lang)}</h2>
        <div className="result-name">
          {player.name} · N.{player.number}
        </div>
        <div className="result-span">
          {roleLabel(player.role, lang)} · {ageSpanLabel(p.startAge, p.endAge, t("years", lang), lang)} · {seasonCountLabel(p.seasons, lang)} · {t("peak", lang)} {displayedPeak(player.seasonHistory, p.peak)}
        </div>
        <div className={`hof-seal ${hof}`}>{t(hof === "hall" ? "hofHall" : hof === "borderline" ? "hofBorder" : "hofOut", lang)}</div>
        <p className="result-close">{nx(v.closing, lang)}</p>
        {jerseys.length > 0 && (
          <div className="result-jerseys" aria-label={t("jerseysWorn", lang)}>
            {jerseys.map((t) => (
              <span key={t.abbr} title={t.name}>
                <TeamMark team={t} size={36} number={player.number} />
              </span>
            ))}
          </div>
        )}
        <div className="career-complete">
          <h3>{t("careerDone", lang)}</h3>
          {hof === "hall" ? <p>{t("hofIn", lang)}</p> : null}
        </div>
        <p className="feel-line">{nx(comment, lang)}</p>
      </div>
      <h4 className="stats-heading">{t("finalAttrs", lang)}</h4>
      <div className="attr-block">
        <AttrBars attrs={player.attrs} />
      </div>
      <LegacyBlock entry={shown} />
      <h4 className="stats-heading">{t("traitsRevealed", lang)}</h4>
      {(Object.keys(HIDDEN_LABELS) as HiddenKey[]).map((k) => (
        <div key={k} className="mb-2">
          <div className="flex justify-between text-[12.5px] text-muted">
            <span>{hiddenLabel(k, lang)}</span>
            <b className="text-chalk">{player.hidden[k].toFixed(0)}</b>
          </div>
          <div className="attr-bar-track">
            <div className="attr-bar-fill" style={{ width: `${player.hidden[k]}%` }} />
          </div>
        </div>
      ))}
      <button className="primary-btn mt-6" onClick={onReplay}>
        <RotateCcw className="inline size-4 mr-1" aria-hidden="true" /> {t("anotherLife", lang)}
      </button>
      <button className="ghost-btn mt-2.5" onClick={onArchive}>
        {t("archive", lang)}
      </button>
    </section>
  );
}

function ArchiveView({
  archive,
  viewing,
  setViewing,
  onBack,
}: {
  archive: ArchiveCareer[];
  viewing: ArchiveCareer | null;
  setViewing: (c: ArchiveCareer | null) => void;
  onBack: () => void;
}) {
  const lang = useLang();
  const rivalName = viewing ? archivedRival(viewing.choices) : undefined;
  if (viewing) {
    return (
      <section className="fade-in">
        <button className="back-link" onClick={() => setViewing(null)}>
          <ChevronLeft className="size-4" aria-hidden="true" /> {t("archive", lang)}
        </button>
        <h2 className="page-title">{viewing.name}</h2>
        <p className="text-muted text-[13px] mb-4">
          {roleLabel(viewing.role, lang)} · {nx(viewing.verdict, lang)} · {t("peak", lang)} {displayedPeak(viewing.history, viewing.peak)}
          {viewing.apexAge ? tf("atAge", { n: viewing.apexAge }, lang) : ""} · {countWord(viewing.titles, t(viewing.titles === 1 ? "titleOne" : "titleMany", lang), lang)}
          {viewing.difficulty ? ` · ${difficultyFace(viewing.difficulty, lang).label}` : ""}
        </p>
        {archiveIssues(viewing).map((issue) => (
          <p key={issue} className="app-notice" role="status" data-archive-issue={issue}>
            {t(issue === "card-dropped" ? "archiveCardDropped" : issue === "card-mismatch" ? "archiveCardMismatch" : issue === "card-unverified" ? "archiveCardUnverified" : "archiveRecordMismatch", lang)}
          </p>
        ))}
        <p className="italic text-muted text-[14px] mb-4">{nx(viewing.closing, lang)}</p>
        <LegacyBlock entry={viewing} />
        <h4 className="font-display text-[18px] mt-4 mb-2">{t("choices", lang)}</h4>
        {viewing.choices.map((c, i) => (
          <div key={i} className="text-[13px] py-1 text-muted">
            {tf("seasonShort", { n: c.season }, lang)} {contextualText(c.title, lang, {rivalName: rivalName})}: <span className="text-chalk">{contextualText(c.pick, lang, {rivalName: rivalName})}</span>
            {choiceShowsVoidedExtraYear(c, viewing) ? <span> — {t("extraYearVoided", lang)}</span> : null}
          </div>
        ))}
      </section>
    );
  }
  return (
    <section className="fade-in">
      <button className="back-link" onClick={onBack}>
        <ChevronLeft className="size-4" aria-hidden="true" /> {t("home", lang)}
      </button>
      <h2 className="page-title">{t("archive", lang)}</h2>
      {archive.length === 0 && <p className="text-muted">{t("archiveEmpty", lang)}</p>}
      {archive.map((c) => (
        <button
          key={c.id}
          className="choice-btn archive-card mb-2"
          data-career-id={c.careerId || undefined}
          onClick={() => setViewing(c)}
        >
          <span className="font-display text-[18px]">{c.name}</span>
          <span className="text-[12.5px] text-muted">
            {c.history[0]?.season && c.history[c.history.length - 1]?.season
              ? `${getSeasonDisplayLabel(c.history[0].season)} → ${getSeasonDisplayLabel(c.history[c.history.length - 1]!.season)}`
              : seasonCountLabel(c.seasons, lang)}
            {" · "}
            {roleLabel(c.role, lang)} · {nx(c.verdict, lang)}
            {c.titles ? ` · ${countWord(c.titles, t(c.titles === 1 ? "titleOne" : "titleMany", lang), lang)}` : ""}
            {c.difficulty ? ` · ${difficultyFace(c.difficulty, lang).label}` : ""}
            {c.simulated ? " · sim" : ""}
            {archiveIssues(c).length ? ` · ⚠ ${t("archiveIntegrityFlag", lang)}` : ""}
          </span>
        </button>
      ))}
    </section>
  );
}
