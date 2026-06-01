/**
 * Eat That Frog - Background Service Worker
 */

const DEFAULT_BLOCKED_SITES = [
  "instagram.com",
  "facebook.com",
  "twitter.com",
  "x.com",
  "reddit.com",
  "youtube.com",
  "linkedin.com",
  "netflix.com"
];

// Helper to update blocking rules
async function updateBlockingRules(isEnabled: boolean, customSites: string[] = []) {
  const sites = [...new Set([...DEFAULT_BLOCKED_SITES, ...customSites])];

  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const existingRuleIds = (existingRules || []).map((rule) => rule.id);

  if (!isEnabled) {
    if (existingRuleIds && existingRuleIds.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existingRuleIds });
    }
    console.log("Blocking rules removed.");
    return;
  }

  const rules = sites.map((site, index) => ({
    id: index + 1,
    priority: 1,
    action: {
      type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
      redirect: { extensionPath: '/blocked.html' },
    },
    condition: {
      // Domain anchor: matches the domain AND all subdomains (www., m., etc.).
      urlFilter: `||${site}`,
      resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME],
    },
  }));

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existingRuleIds,
    addRules: rules as unknown as chrome.declarativeNetRequest.Rule[],
  });
  console.log(`Blocking rules updated (${(sites || []).length} sites blocked).`);
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Eat That Frog Extension installed.");
  chrome.storage.local.set({ focusMode: false, customBlockedSites: [] });
});

// Watch for focus mode changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.focusMode || changes.customBlockedSites)) {
    chrome.storage.local.get(['focusMode', 'customBlockedSites'], (result) => {
      updateBlockingRules(!!result.focusMode, (result.customBlockedSites as string[]) || []);
    });
  }
});

/* ----------------------------------------------------------------------------
 * Pomodoro completion — owned by the background worker
 * --------------------------------------------------------------------------
 * The foreground dashboard only DISPLAYS the countdown. The moment a session
 * finishes is handled here via chrome.alarms, so it fires accurately even with
 * no new-tab page open. This is the single source of truth for recording a
 * completed Pomodoro, switching focus<->break, notifying, and (optionally)
 * auto-starting the next session so focus does not stall at 25 minutes.
 */

const TIMER_KEY = 'timerState';
const ALARM_NAME = 'pomodoroEnd';

interface PersistedTimer {
  isRunning: boolean;
  mode: 'focus' | 'break';
  activeTaskId: string | null;
  endsAt: number | null;
  remaining: number;
  focusDuration: number;
  breakDuration: number;
  lastProcessedEndsAt: number | null;
}

interface StoredTask {
  id: string;
  text?: string;
  pomodoros: number;
  totalMinutes: number;
  [key: string]: unknown;
}

interface AppSettingsLike {
  autoStart?: boolean;
}

function getLocal<T>(keys: string[]): Promise<T> {
  return new Promise((resolve) => chrome.storage.local.get(keys, (r) => resolve(r as T)));
}

function notify(id: string, title: string, message: string) {
  try {
    chrome.notifications.create(id, {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/frog-128.png'),
      title,
      message,
      priority: 2,
      requireInteraction: false,
    });
  } catch {
    /* notifications unavailable - non-fatal */
  }
}

async function handlePomodoroEnd() {
  const data = await getLocal<{
    timerState?: PersistedTimer;
    tasks?: StoredTask[];
    settings?: AppSettingsLike;
  }>([TIMER_KEY, 'tasks', 'settings']);

  const timer = data.timerState;
  const tasks = data.tasks || [];
  const autoStart = !!data.settings?.autoStart;

  if (!timer || !timer.isRunning || !timer.endsAt) return;
  if (timer.lastProcessedEndsAt === timer.endsAt) return;
  if (Date.now() < timer.endsAt - 1000) return;

  const finishedEndsAt = timer.endsAt;
  const wasFocus = timer.mode === 'focus';
  let finishedTaskName = '';

  // Record a completed Pomodoro against the active task.
  if (wasFocus && timer.activeTaskId) {
    const updatedTasks = tasks.map((t) => {
      if (t.id !== timer.activeTaskId) return t;
      finishedTaskName = String(t.text ?? '');
      return {
        ...t,
        pomodoros: (t.pomodoros || 0) + 1,
        totalMinutes: (t.totalMinutes || 0) + timer.focusDuration,
      };
    });
    await chrome.storage.local.set({ tasks: updatedTasks });
  }

  const newMode: 'focus' | 'break' = wasFocus ? 'break' : 'focus';
  const newDurationMin = newMode === 'focus' ? timer.focusDuration : timer.breakDuration;

  // Auto-continue: if enabled, the next phase starts RUNNING immediately so the
  // cycle never stalls. Otherwise it sits idle waiting for a manual start.
  const nextEndsAt = autoStart ? Date.now() + newDurationMin * 60 * 1000 : null;
  const newTimer: PersistedTimer = {
    isRunning: autoStart,
    mode: newMode,
    activeTaskId: timer.activeTaskId,
    endsAt: nextEndsAt,
    remaining: newDurationMin * 60,
    focusDuration: timer.focusDuration,
    breakDuration: timer.breakDuration,
    lastProcessedEndsAt: finishedEndsAt,
  };
  await chrome.storage.local.set({ [TIMER_KEY]: newTimer });

  // Re-arm the alarm if we auto-started the next phase.
  if (autoStart && nextEndsAt) {
    chrome.alarms.create(ALARM_NAME, { when: nextEndsAt });
  } else {
    chrome.alarms.clear(ALARM_NAME);
  }

  // Always notify.
  if (wasFocus) {
    const base = finishedTaskName
      ? `Nice work on "${finishedTaskName}".`
      : 'Focus session done.';
    notify(
      `etf-${finishedEndsAt}`,
      'Frog session complete!',
      autoStart ? `${base} Break started automatically.` : `${base} Time for a break.`
    );
  } else {
    notify(
      `etf-${finishedEndsAt}`,
      'Break over - back to it',
      autoStart ? 'Next focus session started automatically.' : 'Start your next focus session.'
    );
  }
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) handlePomodoroEnd();
});

// When the dashboard (re)writes the timer, (re)arm or clear the alarm so the
// background completion stays in lockstep with start/pause/reset/switch/skip.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes[TIMER_KEY]) return;
  const t = changes[TIMER_KEY].newValue as PersistedTimer | undefined;
  if (t && t.isRunning && t.endsAt) {
    chrome.alarms.create(ALARM_NAME, { when: t.endsAt });
  } else {
    chrome.alarms.clear(ALARM_NAME);
  }
});
