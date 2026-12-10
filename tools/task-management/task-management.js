// eslint-disable-next-line import/no-unresolved
import DA_SDK from 'https://da.live/nx/utils/sdk.js';
// eslint-disable-next-line import/no-unresolved
import { LitElement, html, nothing } from 'da-lit';

// Super Lite components (sl-button, etc.)
import 'https://da.live/nx/public/sl/components.js';

// Application styles (adopted into the shadow root)
import loadStyle from '../../scripts/utils/styles.js';
import { sendAnalyticsData } from '../../scripts/utils/analytics.js';

const styles = await loadStyle(import.meta.url);

/* ── SVG icons (Lit templates) ──────────────────────────────────────── */

const iconSuccess = () => html`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32" fill="none">
    <circle cx="12" cy="12" r="11" fill="#12805c"></circle>
    <path d="M7 12.5l3 3 7-7" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
  </svg>`;

const iconFailure = () => html`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32" fill="none">
    <circle cx="12" cy="12" r="11" fill="#d7373f"></circle>
    <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2" stroke-linecap="round"></path>
  </svg>`;

/* Small action icons (15px). Each icon is ONE self-contained <svg> template —
   the inner <path> nodes must live in the SAME html`` as the <svg> so they are
   parsed in the SVG namespace. A separate html`` path fragment renders as an
   inert HTMLUnknownElement and shows nothing. */
const ACTION_ICONS = {
  play: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4l14 8-14 8z" fill="currentColor" stroke="none"></path></svg>`,
  check: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"></path></svg>`,
  close: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>`,
  external: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"></path><path d="M20 4l-9 9"></path><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path></svg>`,
  clock: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>`,
  refresh: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"></path><path d="M21 3v5h-5"></path></svg>`,
  info: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5"></path><path d="M12 8h.01"></path></svg>`,
  gear: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
  comment: () => html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"></path></svg>`,
};

/* ── Friendly errors ─────────────────────────────────────────────────── */

// Turn raw errors such as `HTTP 403 {"error":{"message":"…"}}` into a short
// title plus the human-readable detail Workfront returned.
function friendlyError(err) {
  const raw = (err && err.message) || String(err || '');
  let detail = raw;
  const brace = raw.indexOf('{');
  if (brace !== -1) {
    try {
      const json = JSON.parse(raw.slice(brace));
      detail = json.error?.message || json.message || raw.slice(0, brace);
    } catch (e) {
      detail = raw.slice(0, brace);
    }
  }
  detail = detail.replace(/\s*[–-]\s*$/, '').replace(/^HTTP \d+\s*/, '').trim();
  if (/failed:?\s*\d{3}\s*$/i.test(detail)) detail = '';
  const status = Number((raw.match(/\b(?:HTTP |: )?(401|403|404|429|5\d\d)\b/) || [])[1]);
  let title = 'Something went wrong';
  if (/failed to fetch|networkerror/i.test(raw)) {
    title = 'Can\'t reach Workfront';
    detail = 'Check your connection and try again.';
  } else if (status === 401) {
    title = 'Not signed in to Workfront';
    detail = detail || 'Your session may have expired. Reload and sign in again.';
  } else if (status === 403) {
    title = 'You don\'t have permission';
  } else if (status === 404) {
    title = 'Not found';
  } else if (status === 429) {
    title = 'Too many requests';
    detail = 'Wait a moment and try again.';
  } else if (status >= 500) {
    title = 'Workfront had a problem';
  }
  return { title, detail: detail || raw };
}

function renderAlert(err, { title, onRetry, onDismiss } = {}) {
  const friendly = friendlyError(err);
  return html`
    <div class="alert" role="alert">
      <span class="alert-icon">${iconFailure()}</span>
      <div class="alert-body">
        <strong class="alert-title">${title || friendly.title}</strong>
        ${friendly.detail ? html`<p class="alert-detail">${friendly.detail}</p>` : nothing}
      </div>
      <div class="alert-actions">
        ${onRetry ? html`<button type="button" class="alert-btn" @click=${onRetry}>Retry</button>` : nothing}
        ${onDismiss ? html`<button type="button" class="alert-btn secondary" @click=${onDismiss}>Dismiss</button>` : nothing}
      </div>
    </div>`;
}

// Static Workfront API paths, appended to the configured instance URL.
const WORKFRONT_API_VERSION = 'v19.0';
const WORKFRONT_API_BASE = `/attask/api/${WORKFRONT_API_VERSION}`;
const WORKFRONT_USER_PATH = `${WORKFRONT_API_BASE}/user/search`;
const WORKFRONT_TASKS_SEARCH_PATH = `${WORKFRONT_API_BASE}/task/search`;
const WORKFRONT_TASK_ACTION_PATH = `${WORKFRONT_API_BASE}/task`;
const WORKFRONT_NOTE_PATH = `${WORKFRONT_API_BASE}/note`;
const WORKFRONT_NOTE_SEARCH_PATH = `${WORKFRONT_NOTE_PATH}/search`;
const COMMENT_MAX_LENGTH = 2000;
const AIO_WF_ACTION_ENDPOINT = 'https://675172-referencedemopartner-stage.adobeioruntime.net/api/v1/web/ref-demo-api-gateway/wf-actions';

/* ── User profile ────────────────────────────────────────────────────── */

async function fetchUserProfile(token) {
  try {
    const resp = await fetch('https://ims-na1.adobelogin.com/ims/profile/v1', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return { userName: '', userEmail: '' };
    const profile = await resp.json();
    return {
      userName: profile.displayName || profile.name || '',
      userEmail: profile.email || '',
    };
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[task-management] Failed to fetch user profile:', e);
    return { userName: '', userEmail: '' };
  }
}

// Workfront entries from the IMS profile's product context (the products the
// user is entitled to under their Adobe org). Needs the token to carry the
// additional_info.projectedProductContext scope.
async function fetchWorkfrontEntitlements(token) {
  try {
    const resp = await fetch('https://ims-na1.adobelogin.com/ims/profile/v1', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return { error: `IMS profile returned ${resp.status}`, entries: [] };
    const profile = await resp.json();
    if (!profile.projectedProductContext) {
      return { error: 'Token has no projectedProductContext scope', entries: [] };
    }
    const entries = profile.projectedProductContext
      .map((c) => c.prodCtx)
      .filter((c) => c && /workfront|\bwf\b/i.test(JSON.stringify(c)));
    const details = entries.map((c) => {
      try {
        const data = JSON.parse(c.fulfillable_data);
        const url = (data.hostname.startsWith('http') ? data.hostname : `https://${data.hostname}`).replace(/\/+$/, '');
        return { url, label: data.subdomain || new URL(url).hostname.split('.')[0], lane: data.lane || '' };
      } catch (e) {
        return null;
      }
    }).filter(Boolean);
    const unique = details.filter((d, i) => details.findIndex((x) => x.url === d.url) === i);
    return { entries, details: unique, instances: unique.map((d) => d.url) };
  } catch (e) {
    return { error: e.message, entries: [] };
  }
}

// The instance an author picked in the Setup tab (per browser, per site).
const instanceStorageKey = (org, repo) => `task-management:wf-instance:${org}/${repo}`;

// Workfront endpoints derived from the instance chosen in the Setup tab (saved per
// browser and site). Defaults to the first instance in the user's Adobe org entitlements.
async function fetchWorkfrontConfig(org, repo, token) {
  const instances = token ? (await fetchWorkfrontEntitlements(token)).instances || [] : [];
  const saved = localStorage.getItem(instanceStorageKey(org, repo));
  const instance = instances.includes(saved) ? saved : instances[0] || '';
  if (!instance) return { instance: '', tasksUrl: '', actionUrl: '' };
  return {
    instance,
    tasksUrl: `${instance}${WORKFRONT_TASKS_SEARCH_PATH}`,
    actionUrl: `${instance}${WORKFRONT_TASK_ACTION_PATH}`,
  };
}

// Links open in the Workfront instance itself.
function buildWorkfrontProjectUiUrl(config, projectId) {
  if (!config?.instance || !projectId) return '';
  return `${config.instance}/project/${projectId}/overview`;
}

function buildWorkfrontTaskUiUrl(config, taskId) {
  if (!config?.instance || !taskId) return '';
  return `${config.instance}/task/${taskId}/updates`;
}

// Resolve a Workfront user ID from an email address.
async function fetchWorkfrontUserId(instance, email, token) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_USER_PATH}`);
  target.searchParams.set('emailAddr', email);
  target.searchParams.set('fields', 'ID,name');
  target.searchParams.set('method', 'GET');

  const resp = await fetch(target.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) throw new Error(`Workfront user lookup failed: ${resp.status}`);

  const json = await resp.json();
  const user = (json.data || [])[0];
  return user ? user.ID : '';
}

// Look up a Workfront project by exact name; returns { ID, name } or null.
async function findWorkfrontProject(instance, name, token) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_API_BASE}/proj/search`);
  target.searchParams.set('name', name);
  target.searchParams.set('name_Mod', 'cieq');
  target.searchParams.set('fields', 'ID,name');
  target.searchParams.set('method', 'GET');
  const resp = await fetch(target.toString(), { headers: { Authorization: `Bearer ${token}` } });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} ${(await resp.text()).slice(0, 300)}`);
  const json = await resp.json();
  if (json.error) throw new Error(json.error.message);
  return (json.data || [])[0] || null;
}

async function fetchWorkfrontUsers(instance, token) {
  const users = new Map();
  const pageSize = 100;
  for (let offset = 0; ; offset += pageSize) {
    const target = new URL(AIO_WF_ACTION_ENDPOINT);
    target.searchParams.set('url', `${instance}${WORKFRONT_USER_PATH}`);
    target.searchParams.set('method', 'GET');
    target.searchParams.set('isActive', 'true');
    target.searchParams.set('fields', 'ID,name,emailAddr');
    target.searchParams.set('name_Sort', 'asc');
    target.searchParams.set('$$LIMIT', String(pageSize));
    target.searchParams.set('$$FIRST', String(offset));
    const resp = await fetch(target.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) throw new Error(`Workfront users fetch failed: ${resp.status}`);
    const json = await resp.json();
    if (json.error || !Array.isArray(json.data)) {
      throw new Error(json.error?.message || 'Invalid Workfront users response.');
    }
    const previousSize = users.size;
    json.data.forEach((user) => {
      if (user.ID) users.set(user.ID, user);
    });
    if (json.data.length < pageSize) break;
    if (users.size === previousSize) {
      throw new Error('Workfront user pagination did not advance. Check the gateway filters.');
    }
  }
  return [...users.values()].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
}

async function reassignWorkfrontTask(instance, taskId, userId, token) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_TASK_ACTION_PATH}/${taskId}`);
  target.searchParams.set('method', 'PUT');
  target.searchParams.set('assignedToID', userId);
  target.searchParams.set('fields', 'ID,assignedToID');
  const resp = await fetch(target.toString(), {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) throw new Error(`Workfront reassignment failed: ${resp.status}`);
  const json = await resp.json();
  if (json.error || json.data?.assignedToID !== userId) {
    throw new Error(json.error?.message || 'Workfront did not confirm the new assignee.');
  }
}

/* ── Workfront tasks ─────────────────────────────────────────────────── */

// Fields requested for each task in the Workfront task/search call.
const WORKFRONT_TASK_FIELDS = [
  'ID', 'name', 'status', 'percentComplete', 'priority', 'priorityColor', 'condition',
  'plannedStartDate', 'plannedCompletionDate', 'commitDate', 'canStart', 'isReady',
  'isStatusComplete', 'hasDocuments', 'hasNotes', 'hasMessages',
  'workRequired', 'taskNumber', 'description', 'URL', 'project:name', 'projectID', 'assignedTo:name', 'assignedToID', 'objCode',
].join(',');

// Workfront dates look like "2026-08-07T09:00:00:000-0700" — show just the date part.
function formatTaskDate(value) {
  if (!value) return '';
  const iso = String(value).slice(0, 10);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function parseTaskDateToMs(value) {
  if (!value) return 0;
  const ms = Date.parse(String(value).slice(0, 10));
  return Number.isNaN(ms) ? 0 : ms;
}

function getTaskSortDateMs(task) {
  return parseTaskDateToMs(task.plannedStartDate)
    || parseTaskDateToMs(task.plannedCompletionDate)
    || parseTaskDateToMs(task.commitDate);
}

function toNumberOrZero(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

const STATUS_LABELS = {
  NEW: 'New',
  INP: 'In Progress',
  CPL: 'Complete',
  REJ: 'Rejected',
};

function getStatusLabel(status) {
  const s = (status || '').toUpperCase();
  return STATUS_LABELS[s] || status || '';
}

function getStatusSortRank(status) {
  const s = (status || '').toUpperCase();
  if (s === 'NEW') return 0;
  if (s === 'INP') return 1;
  if (s === 'CPL') return 3;
  if (s === 'REJ') return 4;
  return 2;
}

async function fetchWorkfrontTasks(url, assignedToId, token, config = {}) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', url);
  target.searchParams.set('method', 'GET');
  target.searchParams.set('fields', WORKFRONT_TASK_FIELDS);
  if (assignedToId) target.searchParams.set('assignedToID', assignedToId);

  const resp = await fetch(target.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) throw new Error(`Workfront tasks fetch failed: ${resp.status}`);

  const json = await resp.json();
  const rows = json.data || [];
  const tasks = rows.map((row) => ({
    ...row,
    id: row.ID,
    projectId: row.projectID || row.project?.ID || '',
    status: (row.status || '').toUpperCase(),
    statusLabel: getStatusLabel(row.status),
    taskUiUrl: buildWorkfrontTaskUiUrl(config, row.ID) || row.URL || '',
    projectUiUrl: buildWorkfrontProjectUiUrl(config, row.projectID || row.project?.ID || ''),
  }));

  tasks.sort((a, b) => {
    const byDate = getTaskSortDateMs(b) - getTaskSortDateMs(a);
    if (byDate !== 0) return byDate;
    const byStatus = getStatusSortRank(a.status) - getStatusSortRank(b.status);
    if (byStatus !== 0) return byStatus;
    return toNumberOrZero(b.taskNumber) - toNumberOrZero(a.taskNumber);
  });

  return tasks;
}

async function updateWorkfrontTask(url, task, action, token) {
  // Route through the AIO gateway (same as fetchWorkfrontTasks) to avoid CORS.
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('method', 'PUT');

  if (action.wfAction) {
    // Workfront "work action" (e.g. acceptWork = "Work On It"). This is what the
    // native UI sends — a plain status write is a no-op for a NEW assigned task.
    target.searchParams.set('url', url);
    target.searchParams.set('action', action.wfAction);
    target.searchParams.set('id', task.id);
  } else {
    // Fallback: direct status write (used until the work-action name is known).
    target.searchParams.set('url', `${url}/${task.id}`);
    target.searchParams.set('status', action.key);
  }

  const resp = await fetch(target.toString(), {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Workfront update failed: ${resp.status} – ${body}`);
  }
  return resp.json();
}

/* ── Workfront task comments (Notes) ─────────────────────────────────── */

async function fetchTaskComments(instance, taskId, token) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_NOTE_SEARCH_PATH}`);
  target.searchParams.set('method', 'GET');
  target.searchParams.set('noteObjCode', 'TASK');
  target.searchParams.set('objID', taskId);
  target.searchParams.set('fields', 'noteText,entryDate,owner:name');
  target.searchParams.set('entryDate_Sort', 'desc');
  target.searchParams.set('$$LIMIT', '50');

  const resp = await fetch(target.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) throw new Error(`Workfront comments fetch failed: ${resp.status}`);

  const json = await resp.json();
  return (json.data || []).map((n) => ({
    id: n.ID,
    text: n.noteText || '',
    date: n.entryDate || '',
    author: n.owner?.name || '',
  }));
}

async function addTaskComment(instance, taskId, text, token, mentionedUsers = []) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_NOTE_PATH}`);
  target.searchParams.set('method', 'POST');
  if (mentionedUsers.length) {
    target.searchParams.set('updates', JSON.stringify({
      noteObjCode: 'TASK',
      objID: taskId,
      noteText: text,
      tags: mentionedUsers.map((user) => ({
        objID: user.ID,
        objObjCode: 'USER',
        userID: user.ID,
      })),
    }));
  } else {
    target.searchParams.set('noteObjCode', 'TASK');
    target.searchParams.set('objID', taskId);
    target.searchParams.set('noteText', text);
  }

  const resp = await fetch(target.toString(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Workfront comment failed: ${resp.status} – ${body}`);
  }
  const json = await resp.json();
  if (json.error || !json.data?.ID) {
    throw new Error(json.error?.message || 'Workfront did not confirm the comment was created.');
  }
  return json;
}

async function createWorkfrontProject(instance, name, token) {
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_API_BASE}/proj`);
  target.searchParams.set('method', 'POST');
  target.searchParams.set('name', name);

  const resp = await fetch(target.toString(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await resp.text();
  if (!resp.ok) throw new Error(`HTTP ${resp.status} ${body.slice(0, 300)}`);
  const json = JSON.parse(body);
  if (json.error || !json.data?.ID) throw new Error(json.error?.message || 'No project ID returned');
  return json.data;
}

// Create a review task for the page under the site's Workfront project,
// assigned to the current user when their Workfront user can be resolved.
async function createReviewTask(instance, project, page, token) {
  let assignedToId = '';
  try {
    const { userEmail } = await fetchUserProfile(token);
    assignedToId = await fetchWorkfrontUserId(instance, userEmail, token);
  } catch (e) {
    // unassigned task is still created
  }
  const target = new URL(AIO_WF_ACTION_ENDPOINT);
  target.searchParams.set('url', `${instance}${WORKFRONT_TASK_ACTION_PATH}`);
  target.searchParams.set('method', 'POST');
  target.searchParams.set('updates', JSON.stringify({
    name: `Review: ${page.title}`,
    projectID: project.ID,
    description: `Please review ${page.url}`,
    ...(assignedToId ? { assignedToID: assignedToId } : {}),
  }));
  const resp = await fetch(target.toString(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await resp.text();
  if (!resp.ok) throw new Error(`Workfront task creation failed: ${resp.status} ${body.slice(0, 300)}`);
  const json = JSON.parse(body);
  if (json.error || !json.data?.ID) throw new Error(json.error?.message || 'Workfront did not confirm the task was created.');
  return json.data;
}

/* ── Resolve org / repo from DA SDK context ──────────────────────────── */

function resolveOrgRepo(context) {
  if (context.org && context.repo) {
    return { org: context.org, repo: context.repo, path: context.path || '/' };
  }

  const url = context.url || context.location || context.href || '';
  const hashPath = url.includes('#') ? url.split('#')[1] : '';
  const segments = (hashPath || '').split('/').filter(Boolean);
  if (segments.length >= 2) {
    return { org: segments[0], repo: segments[1], path: `/${segments.slice(2).join('/')}` };
  }

  const values = Object.values(context).filter((v) => typeof v === 'string');
  const slashVal = values.find((v) => v.split('/').filter(Boolean).length >= 2);
  if (slashVal) {
    const parts = slashVal.split('/').filter(Boolean);
    return { org: parts[0], repo: parts[1], path: `/${parts.slice(2).join('/')}` };
  }

  throw new Error(`Could not resolve org/repo from context: ${JSON.stringify(context)}`);
}

function buildAemPageUrl(org, repo, path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `https://main--${repo}--${org}.aem.page${normalizedPath}`;
}

// Page title from the metadata block "Title" row, else the first h1,
// else the page name (last path segment).
async function fetchPageTitle(org, repo, path, token) {
  const pageName = path.split('/').filter(Boolean).pop() || 'index';
  try {
    const resp = await fetch(`https://admin.da.live/source/${org}/${repo}${path.replace(/\/$/, '/index')}.html`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return pageName;
    const doc = new DOMParser().parseFromString(await resp.text(), 'text/html');
    const titleRow = [...doc.querySelectorAll('.metadata > div')]
      .find((row) => row.children[0]?.textContent.trim().toLowerCase() === 'title');
    const title = titleRow?.children[1]?.textContent.trim()
      || doc.querySelector('h1')?.textContent.trim();
    return title || pageName;
  } catch (e) {
    return pageName;
  }
}

const REVIEW_PROGRESS_SEQUENCE = [
  'Fetching page details…',
  'Collecting user details…',
  'Creating project in Workfront…',
  'Creating review task…',
  'Assigning it to the user…',
  'Nearly completed…',
];

const REVIEW_SLOW_HINT = 'About to finish... just a few more seconds...';

// Every task always shows the same set of action buttons; each one is disabled
// when the transition is not valid from the task's current status (e.g. a task
// already in progress shows Start disabled, a completed task shows Complete
// disabled). Keeps the button layout stable across statuses.
const TASK_ACTIONS = [
  // wfAction = Workfront work-action verb (from the native "Work On It" call).
  // Start is confirmed (acceptWork); Complete/Reject verbs are TBD — capture the
  // "Mark as Done" / reject requests and fill them in to switch off the fallback.
  {
    key: 'INP', label: 'Start', icon: 'play', wfAction: 'acceptWork',
  },
  { key: 'CPL', label: 'Complete', icon: 'check' },
  {
    key: 'REJ', label: 'Reject', icon: 'close', variant: 'secondary',
  },
];

// Statuses from which each action is still available. Anything else → disabled.
const ACTION_ENABLED_FROM = {
  INP: ['NEW'], // can only Start a NEW task
  CPL: ['NEW', 'INP'], // can Complete while new or in progress
  REJ: ['NEW', 'INP'], // can Reject while new or in progress
};

function isActionDisabled(status, actionKey) {
  const from = ACTION_ENABLED_FROM[actionKey] || [];
  return !from.includes((status || '').toUpperCase());
}

// True when the task is past its due date and not yet complete.
function isTaskOverdue(task) {
  const raw = task.plannedCompletionDate || task.commitDate;
  if (!raw || task.status === 'CPL') return false;
  const due = new Date(String(raw).slice(0, 10));
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

// "40% · 6/16h" style progress label (hours derived from workRequired minutes).
function taskProgressLabel(task) {
  const pct = Math.round(task.percentComplete || 0);
  const plannedH = task.workRequired ? Math.round(task.workRequired / 60) : 0;
  if (!plannedH) return `${pct}%`;
  const doneH = Math.round(plannedH * (pct / 100));
  return `${pct}% · ${doneH}/${plannedH}h`;
}

// Clickable stat tiles; "all" (Assigned to you) applies no extra filter.
const TASK_STAT_FILTERS = {
  all: () => true,
  inprogress: (t) => t.status === 'INP',
  due: (t) => {
    const raw = t.plannedCompletionDate || t.commitDate;
    if (!raw || t.status === 'CPL') return false;
    const due = new Date(String(raw).slice(0, 10));
    if (Number.isNaN(due.getTime())) return false;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return due >= start && due <= end;
  },
};

/* ── Lit component ───────────────────────────────────────────────────── */

class RefDemoTaskManagement extends LitElement {
  static properties = {
    token: { attribute: false },
    context: { attribute: false },
    onClose: { attribute: false },
    _setup: { state: true }, // { state, repo, instance, project, busy, error, message }
    _allowed: { state: true }, // undefined while gating, then boolean
    _tab: { state: true }, // 'setup' | 'tasks'
    // Service tab
    _view: { state: true }, // 'confirm' | 'loading' | 'result'
    _isSuccess: { state: true },
    _message: { state: true },
    _loadingMessage: { state: true },
    // Tasks tab
    _tasksState: { state: true }, // 'idle' | 'loading' | 'loaded' | 'error'
    _tasks: { state: true },
    _tasksError: { state: true },
    _taskActionError: { state: true },
    _busyTaskId: { state: true },
    _taskQuery: { state: true },
    _showAllTasks: { state: true },
    _reviewError: { state: true },
    _statFilter: { state: true }, // 'all' | 'inprogress' | 'due'
    // Task comments
    _commentsTaskId: { state: true }, // task whose comment thread is open
    _comments: { state: true }, // { [taskId]: { state, items, error } }
    _commentDraft: { state: true },
    _commentPosting: { state: true },
    _commentError: { state: true },
    _commentNotice: { state: true },
    _workfrontUsers: { state: true },
    _usersState: { state: true },
    _usersError: { state: true },
    _mentionedUsers: { state: true },
    _assigneeId: { state: true },
    _assigneeSearch: { state: true },
    _tagSearch: { state: true },
  };

  constructor() {
    super();
    this._tab = 'tasks';
    this._view = 'confirm';
    [this._loadingMessage] = REVIEW_PROGRESS_SEQUENCE;
    this._tasksState = 'idle';
    this._tasks = [];
    this._taskQuery = '';
    this._statFilter = 'all';
    this._comments = {};
    this._commentDraft = '';
    this._commentPosting = false;
    this._workfrontUsers = [];
    this._usersState = 'idle';
    this._mentionedUsers = [];
    this._assigneeId = '';
    this._assigneeSearch = undefined;
    this._tagSearch = '';
    this._progressIndex = 0;
    this._progressTicker = null;
    this._slowHintTimer = null;
    this._slowHintShown = false;
  }

  setLoadingMessage(message) {
    this._loadingMessage = message;
  }

  advanceProgressTo(index) {
    const bounded = Math.max(0, Math.min(index, REVIEW_PROGRESS_SEQUENCE.length - 1));
    if (bounded <= this._progressIndex) return;
    this._progressIndex = bounded;
    this.setLoadingMessage(REVIEW_PROGRESS_SEQUENCE[this._progressIndex]);
  }

  handleServiceProgress(message) {
    const idx = REVIEW_PROGRESS_SEQUENCE.indexOf(message);
    if (idx !== -1) this.advanceProgressTo(idx);
  }

  startProgressSequence() {
    this.stopProgressSequence();
    this._progressIndex = 0;
    this._slowHintShown = false;
    this.setLoadingMessage(REVIEW_PROGRESS_SEQUENCE[0]);

    this._progressTicker = window.setInterval(() => {
      if (this._view !== 'loading') return;
      if (this._progressIndex < REVIEW_PROGRESS_SEQUENCE.length - 1) {
        this.advanceProgressTo(this._progressIndex + 1);
      }
    }, 2000);

    this._slowHintTimer = window.setTimeout(() => {
      if (this._view !== 'loading') return;
      if (this._progressIndex >= REVIEW_PROGRESS_SEQUENCE.length - 2 && !this._slowHintShown) {
        this._slowHintShown = true;
        this.setLoadingMessage(REVIEW_SLOW_HINT);
      }
    }, 12000);
  }

  stopProgressSequence() {
    if (this._progressTicker) {
      clearInterval(this._progressTicker);
      this._progressTicker = null;
    }
    if (this._slowHintTimer) {
      clearTimeout(this._slowHintTimer);
      this._slowHintTimer = null;
    }
  }

  // Tasks for the page open in DA: review tasks link to the page's aem.page/aem.live URL.
  get scopedTasks() {
    if (this._showAllTasks) return this._tasks;
    let pageRegex;
    try {
      const { org, repo, path } = resolveOrgRepo(this.context);
      const escaped = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pagePath = path.startsWith('/') ? path : `/${path}`;
      pageRegex = new RegExp(`--${escaped(repo)}--${escaped(org)}\\.aem\\.(page|live)${escaped(pagePath)}(?![\\w/-])`, 'i');
    } catch (e) {
      return this._tasks;
    }
    return this._tasks.filter((t) => pageRegex.test(t.description || ''));
  }

  get filteredTasks() {
    const q = (this._taskQuery || '').trim().toLowerCase();
    const statFilter = TASK_STAT_FILTERS[this._statFilter] || TASK_STAT_FILTERS.all;
    const scoped = this.scopedTasks.filter(statFilter);
    if (!q) return scoped;
    return scoped.filter((t) => {
      const name = (t.name || '').toLowerCase();
      const project = (t.project?.name || '').toLowerCase();
      return name.includes(q) || project.includes(q);
    });
  }

  get emptyTasksMessage() {
    if (this._taskQuery) return `No tasks match “${this._taskQuery}”.`;
    return this._showAllTasks
      ? 'No tasks match this filter.'
      : 'No tasks for this page. Switch to “All tasks” to see the rest.';
  }

  get taskStats() {
    const scoped = this.scopedTasks;
    return {
      total: scoped.length,
      inProgress: scoped.filter(TASK_STAT_FILTERS.inprogress).length,
      dueThisWeek: scoped.filter(TASK_STAT_FILTERS.due).length,
    };
  }

  // eslint-disable-next-line class-methods-use-this
  openTask(task) {
    const targetUrl = task.taskUiUrl || task.URL;
    if (targetUrl) window.open(targetUrl, '_blank', 'noopener');
  }

  connectedCallback() {
    super.connectedCallback();
    this.shadowRoot.adoptedStyleSheets = [styles];
    this.gateUser();
    this.loadSetup();
  }

  async loadSetup() {
    this._setup = { state: 'loading' };
    const { org, repo } = resolveOrgRepo(this.context);
    try {
      const [cfg, access] = await Promise.all([
        fetchWorkfrontConfig(org, repo, this.token),
        fetchWorkfrontEntitlements(this.token),
      ]);
      if (!cfg.instance) {
        this._setup = { state: 'error', message: access.error || 'No Workfront instance found for your Adobe org.' };
        return;
      }
      const listed = access.details || [];
      const instances = (listed.some((d) => d.url === cfg.instance)
        ? listed
        : [{ url: cfg.instance, label: new URL(cfg.instance).hostname.split('.')[0], lane: '' }])
        .map((d) => ({ ...d, status: 'checking' }));
      this._setup = {
        state: 'ready', org, repo, instances, selected: cfg.instance,
      };
      await Promise.all(instances.map(async (inst) => {
        let update;
        try {
          update = { status: 'ok', project: await findWorkfrontProject(inst.url, repo, this.token) };
        } catch (e) {
          update = { status: 'error', error: e.message };
        }
        this._setup = {
          ...this._setup,
          instances: this._setup.instances
            .map((i) => (i.url === inst.url ? { ...i, ...update } : i)),
        };
      }));
    } catch (e) {
      this._setup = { state: 'error', message: e.message };
    }
    this.openSetupIfNeeded(org, repo);
  }

  // Land on Setup when no instance was chosen yet or the chosen one has no site project.
  openSetupIfNeeded(org, repo) {
    if (this._tabChosen) return;
    const chosen = !!localStorage.getItem(instanceStorageKey(org, repo))
      || this._setup?.instances?.length === 1;
    if (this._setup?.state === 'error' || !chosen || !this.selectedProject) this._tab = 'setup';
  }

  get selectedProject() {
    const st = this._setup;
    return st?.instances?.find((i) => i.url === st.selected)?.project || null;
  }

  selectInstance(url) {
    const { org, repo } = this._setup;
    localStorage.setItem(instanceStorageKey(org, repo), url);
    this._setup = { ...this._setup, selected: url };
    this._tasksState = 'idle';
  }

  async gateUser() {
    const profile = await fetchUserProfile(this.token);
    this._allowed = typeof profile.userEmail === 'string'
      && profile.userEmail.toLowerCase().endsWith('@adobe.com');
    // Tasks is the default tab — kick off its load once access is granted.
    if (this._allowed && this._tab === 'tasks' && this._tasksState === 'idle') {
      this.loadTasks();
    }
  }

  /* ── Service tab ── */

  async run() {
    this._view = 'loading';
    this.startProgressSequence();
    try {
      await this.createReviewInWorkfront();
      this.advanceProgressTo(REVIEW_PROGRESS_SEQUENCE.length - 1);
      this.setLoadingMessage('Done.');
      this._isSuccess = true;
      this._message = 'Done. Review request submitted.';
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[task-management] Error:', err);
      this._isSuccess = false;
      this._message = err.message || 'Review request failed. Please try again.';
      this._reviewError = err;
    } finally {
      this.stopProgressSequence();
    }
    this._view = 'result';
    if (this._isSuccess) this.loadTasks();
  }

  async createReviewInWorkfront() {
    const { org, repo, path } = resolveOrgRepo(this.context);
    this.handleServiceProgress('Fetching page details…');
    const { instance } = await fetchWorkfrontConfig(org, repo, this.token);
    const project = this.selectedProject || await findWorkfrontProject(instance, repo, this.token);
    if (!project) throw new Error(`No Workfront project named "${repo}" found. Create it in the Setup tab first.`);
    const title = await fetchPageTitle(org, repo, path, this.token);
    this.handleServiceProgress('Creating review task…');
    const page = { title, url: buildAemPageUrl(org, repo, path) };
    await createReviewTask(instance, project, page, this.token);
  }

  close() {
    if (this.onClose) this.onClose();
  }

  showTasksAfterRequest() {
    this._view = 'confirm';
    this._tab = 'tasks';
    this.loadTasks();
  }

  /* ── Tasks tab ── */

  selectTab(tab) {
    this._tabChosen = true;
    this._tab = tab;
    if (tab === 'tasks' && this._tasksState === 'idle') this.loadTasks();
  }

  async loadTasks() {
    if (this._commentPosting) return;
    this._tasksState = 'loading';
    this._tasksError = undefined;
    this._taskActionError = undefined;
    try {
      const { org, repo } = resolveOrgRepo(this.context);
      const profile = await fetchUserProfile(this.token);
      const cfg = await fetchWorkfrontConfig(org, repo, this.token);
      if (!cfg.instance) {
        throw new Error('No Workfront instance found for your Adobe org.');
      }
      const userId = await fetchWorkfrontUserId(cfg.instance, profile.userEmail, this.token);
      if (!userId) throw new Error(`No Workfront user found for ${profile.userEmail}.`);
      this._tasks = await fetchWorkfrontTasks(cfg.tasksUrl, userId, this.token, cfg);
      this._tasksState = 'loaded';
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[task-management] Tasks error:', err);
      this._tasksError = err;
      this._tasksState = 'error';
    }
  }

  async runTaskAction(task, action) {
    if (this._commentPosting) return;
    this._busyTaskId = task.id;
    this._taskActionError = undefined;
    try {
      const { org, repo } = resolveOrgRepo(this.context);
      const cfg = await fetchWorkfrontConfig(org, repo, this.token);
      if (!cfg.actionUrl) {
        throw new Error('No Workfront instance found for your Adobe org.');
      }
      await updateWorkfrontTask(cfg.actionUrl, task, action, this.token);
      // "Work On It" (acceptWork) only accepts the work; follow it with a status
      // write to move the task to In Progress so it shows just the Complete action.
      if (action.wfAction === 'acceptWork') {
        await updateWorkfrontTask(cfg.actionUrl, task, { key: 'INP' }, this.token);
      }
      await this.loadTasks(); // refresh after a successful transition
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[task-management] Task action error:', err);
      this._taskActionError = err;
    } finally {
      this._busyTaskId = undefined;
    }
  }

  /* ── Task comments ── */

  async getWorkfrontInstance() {
    const { org, repo } = resolveOrgRepo(this.context);
    const cfg = await fetchWorkfrontConfig(org, repo, this.token);
    if (!cfg.instance) {
      throw new Error('No Workfront instance found for your Adobe org.');
    }
    return cfg.instance;
  }

  setTaskComments(taskId, value) {
    this._comments = { ...this._comments, [taskId]: value };
  }

  toggleComments(task) {
    if (this._commentPosting) return;
    if (this._commentsTaskId === task.id) {
      this._commentsTaskId = undefined;
      return;
    }
    this._commentsTaskId = task.id;
    this._commentDraft = '';
    this._commentError = undefined;
    this._commentNotice = '';
    this._mentionedUsers = [];
    this._assigneeId = task.assignedToID || '';
    this._assigneeSearch = undefined;
    this._tagSearch = '';
    this.loadComments(task.id);
    this.loadWorkfrontUsers();
  }

  async loadWorkfrontUsers() {
    if (this._usersState === 'loading' || this._usersState === 'loaded') return;
    this._usersState = 'loading';
    this._usersError = '';
    try {
      const instance = await this.getWorkfrontInstance();
      this._workfrontUsers = await fetchWorkfrontUsers(instance, this.token);
      this._usersState = 'loaded';
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[task-management] Users error:', err);
      this._usersError = err.message || 'Failed to load Workfront users.';
      this._usersState = 'error';
    }
  }

  addMention(userId) {
    const user = this._workfrontUsers.find((item) => item.ID === userId);
    if (!user || this._mentionedUsers.some((item) => item.ID === userId)) return;
    const mention = `@${user.name || user.emailAddr || user.ID}`;
    const prefix = this._commentDraft.trimEnd();
    const draft = `${prefix}${prefix ? ' ' : ''}${mention} `;
    if (draft.length > COMMENT_MAX_LENGTH) {
      this._commentError = `Comments cannot exceed ${COMMENT_MAX_LENGTH} characters.`;
      return;
    }
    this._commentDraft = draft;
    this._mentionedUsers = [...this._mentionedUsers, user];
    this._commentError = undefined;
  }

  async loadComments(taskId) {
    const prev = this._comments[taskId];
    this.setTaskComments(taskId, { state: 'loading', items: prev?.items || [] });
    try {
      const instance = await this.getWorkfrontInstance();
      const items = await fetchTaskComments(instance, taskId, this.token);
      this.setTaskComments(taskId, { state: 'loaded', items });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[task-management] Comments error:', err);
      this.setTaskComments(taskId, {
        state: 'error',
        items: prev?.items || [],
        error: err.message || 'Failed to load comments.',
      });
    }
  }

  async postComment(task) {
    const text = (this._commentDraft || '').trim();
    if (this._commentPosting) return;
    if (!text || text.length > COMMENT_MAX_LENGTH) {
      this._commentError = `Enter a comment of 1 to ${COMMENT_MAX_LENGTH} characters.`;
      return;
    }
    const currentTask = this._tasks.find((item) => item.id === task.id) || task;
    if (!this.isAssigneeSelectionValid(currentTask)) {
      this._commentError = 'Select a Workfront user from the suggestions or keep the current assignment.';
      return;
    }
    const reassign = !!this._assigneeId && this._assigneeId !== currentTask.assignedToID;
    const assignee = this._workfrontUsers.find((user) => user.ID === this._assigneeId);
    if (reassign && !assignee) {
      this._commentError = 'Select an available Workfront user before assigning.';
      return;
    }
    const mentions = this._mentionedUsers.filter((user) => text.includes(
      `@${user.name || user.emailAddr || user.ID}`,
    ));
    this._commentPosting = true;
    this._commentError = undefined;
    this._commentNotice = '';
    let assigned = false;
    try {
      const instance = await this.getWorkfrontInstance();
      if (reassign) {
        await reassignWorkfrontTask(instance, task.id, assignee.ID, this.token);
        assigned = true;
        this._tasks = this._tasks.map((item) => (item.id === task.id
          ? { ...item, assignedToID: assignee.ID, assignedTo: { name: assignee.name } }
          : item));
        this._assigneeSearch = undefined;
      }
      await addTaskComment(instance, task.id, text, this.token, mentions);
      this._commentDraft = '';
      this._mentionedUsers = [];
      this._commentNotice = assigned
        ? 'Task reassigned and comment posted. Refresh tasks to update your assigned list.'
        : 'Comment posted.';
      this._tasks = this._tasks.map((t) => (t.id === task.id ? { ...t, hasNotes: true } : t));
      await this.loadComments(task.id);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[task-management] Post comment error:', err);
      const message = err.message || 'Failed to post comment.';
      this._commentError = assigned
        ? `Task reassigned, but the comment was not confirmed. ${message} Check Workfront before retrying.`
        : message;
    } finally {
      this._commentPosting = false;
    }
  }

  async sendAnalyticsForReview() {
    const analyticsTaskmanagementData = [
      { key: 'eVar16', value: 'da-task-management' },
      { key: 'events', value: 'event7' },
      { key: 'pageName', value: 'DATaskManagementUsageInfo' },
    ];

    if (typeof sendAnalyticsData === 'function') {
      await sendAnalyticsData(analyticsTaskmanagementData);
    } else if (typeof window.sendAnalyticsData === 'function') {
      await window.sendAnalyticsData(analyticsTaskmanagementData);
    } else {
      console.warn('sendAnalyticsData is not available');
    }
  }

  /* ── Renderers ── */

  renderNoAccess() {
    return html`
      <div class="task-management-panel">
        <div class="task-management-result">
          <div class="task-management-icon">${iconFailure()}</div>
          <p class="task-management-label">Access denied</p>
          <p class="task-management-detail">You do not have permission to run this extension. Please contact an Adobe administrator if you believe this is a mistake.</p>
        </div>
        <div class="task-management-actions">
          <sl-button @click=${this.close}>Close</sl-button>
        </div>
      </div>`;
  }

  renderApprovalSection() {
    let body;
    if (this._view === 'loading') {
      body = html`
        <div class="approval-row">
          <div class="spinner" aria-hidden="true"></div>
          <span>${this._loadingMessage}</span>
        </div>`;
    } else if (this._view === 'result' && !this._isSuccess) {
      body = renderAlert(this._reviewError || new Error(this._message), {
        title: 'Couldn\'t send for review',
        onDismiss: this.showTasksAfterRequest,
      });
    } else if (this._view === 'result') {
      body = html`
        <div class="approval-row">
          <span class="approval-icon">${iconSuccess()}</span>
          <span><strong>Success</strong> – ${this._message}</span>
          <sl-button class="secondary" @click=${this.showTasksAfterRequest}>Dismiss</sl-button>
        </div>`;
    } else {
      body = html`
        <div class="approval-row">
          <span>Send this page for review?
            <span class="info-tip" tabindex="0" role="button" aria-label="Review request info">
              ${ACTION_ICONS.info()}
              <span class="info-tip-bubble" role="tooltip">Creates a review task under this site's Workfront project (see Setup).</span>
            </span>
          </span>
          <sl-button ?disabled=${!this.selectedProject} @click=${async () => {
  await this.sendAnalyticsForReview();
  this.run();
}}>Request approval</sl-button>
        </div>`;
    }
    return html`<section class="approval" aria-label="Request approval">${body}</section>`;
  }

  renderTask(task) {
    const busy = this._busyTaskId === task.id;
    const project = task.project?.name;
    const taskUrl = task.taskUiUrl || task.URL;
    const projectUrl = task.projectUiUrl;
    let projectContent = nothing;
    if (project) {
      projectContent = projectUrl
        ? html`<a class="task-project-link task-project" href=${projectUrl} target="_blank" rel="noopener noreferrer" title=${project}>${project}</a>`
        : html`<span class="task-project" title=${project}>${project}</span>`;
    }
    const due = formatTaskDate(task.plannedCompletionDate || task.commitDate);
    const overdue = isTaskOverdue(task);
    const pct = Math.round(task.percentComplete || 0);
    const statusClass = (task.status || '').toLowerCase();
    const commentsOpen = this._commentsTaskId === task.id;
    return html`
      <li class="task">
        <div class="task-head">
          ${taskUrl
    ? html`<a class="task-name-link" href=${taskUrl} target="_blank" rel="noopener noreferrer" title=${task.name}><span class="task-name">${task.name}</span></a>`
    : html`<p class="task-name" title=${task.name}>${task.name}</p>`}
          <div class="task-actions">
            ${busy
    ? html`<div class="spinner" aria-hidden="true"></div>`
    : html`
              ${TASK_ACTIONS.map((a) => {
    const disabled = isActionDisabled(task.status, a.key);
    return html`
                <button
                  class="icon-btn ${a.variant || 'primary'}"
                  title=${disabled ? `${a.label} (unavailable)` : a.label}
                  aria-label=${a.label}
                  ?disabled=${disabled}
                  @click=${() => { if (!disabled) this.runTaskAction(task, a); }}>${ACTION_ICONS[a.icon]()}</button>`;
  })}`}
            <button
              class="icon-btn comment-btn ${commentsOpen ? 'active' : ''} ${task.hasNotes ? 'has-comments' : ''}"
              title=${task.hasNotes ? 'Comments' : 'Add comment'}
              aria-label="Comments"
              aria-expanded=${commentsOpen ? 'true' : 'false'}
              @click=${() => this.toggleComments(task)}>${ACTION_ICONS.comment()}</button>
          </div>
        </div>
        <div class="task-sub">
          ${projectContent}
          <span class="task-status status-${statusClass}">${task.statusLabel || task.status || '—'}</span>
        </div>
        <div class="task-foot">
          <div class="task-progress">
            <div class="progress-track">
              <div class="progress-fill ${pct >= 100 ? 'complete' : ''}" style="width:${pct}%"></div>
            </div>
            <span class="progress-label">${taskProgressLabel(task)}</span>
          </div>
          ${due ? html`<span class="task-due ${overdue ? 'overdue' : ''}">${overdue ? ACTION_ICONS.clock() : nothing}${due}</span>` : nothing}
        </div>
        ${commentsOpen ? this.renderComments(task) : nothing}
      </li>`;
  }

  userPickerLabel(user) {
    const label = `${user.name || user.ID}${user.emailAddr ? ` (${user.emailAddr})` : ''}`;
    const duplicate = this._workfrontUsers.some((item) => item.ID !== user.ID
      && item.name === user.name && item.emailAddr === user.emailAddr);
    return duplicate ? `${label} [${user.ID}]` : label;
  }

  // eslint-disable-next-line class-methods-use-this
  keepAssignmentLabel(task) {
    return `${task.assignedTo?.name || 'Current assignee'} (keep assignment)`;
  }

  isAssigneeSelectionValid(task) {
    if (this._assigneeSearch === undefined) return true;
    if (this._assigneeId === (task.assignedToID || '')) {
      return this._assigneeSearch === this.keepAssignmentLabel(task);
    }
    return this._workfrontUsers.some((user) => user.ID === this._assigneeId
      && this.userPickerLabel(user) === this._assigneeSearch);
  }

  renderUserPicker(task, kind) {
    const tagging = kind === 'tag';
    const label = tagging ? 'Tag a user' : 'Assign to';
    const listId = `${kind}-users-${task.id}`;
    const selected = this._workfrontUsers.find((user) => user.ID === this._assigneeId);
    const value = tagging ? this._tagSearch : this._assigneeSearch
      ?? (this._assigneeId === (task.assignedToID || '') || !selected
        ? this.keepAssignmentLabel(task) : this.userPickerLabel(selected));
    const users = this._workfrontUsers.filter((user) => (tagging
      ? !this._mentionedUsers.some((item) => item.ID === user.ID)
      : user.ID !== task.assignedToID));
    return html`
      <label class="comment-user-field">
        ${label}
        <input type="text" list=${listId} aria-label=${label}
          autocomplete="off" placeholder="Search name or email…"
          .value=${value}
          ?disabled=${this._usersState !== 'loaded' || this._commentPosting}
          @input=${(e) => {
    const query = e.target.value;
    const user = users.find((item) => this.userPickerLabel(item) === query);
    if (tagging) {
      this._tagSearch = query;
      if (user) {
        this.addMention(user.ID);
        this._tagSearch = '';
        e.target.value = '';
      }
    } else {
      this._assigneeSearch = query;
      if (user) this._assigneeId = user.ID;
      else if (query === this.keepAssignmentLabel(task)) {
        this._assigneeId = task.assignedToID || '';
      }
    }
  }}
          @keydown=${(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
        <datalist id=${listId}>
          ${tagging ? nothing : html`<option value=${this.keepAssignmentLabel(task)}></option>`}
          ${users.map((user) => html`<option value=${this.userPickerLabel(user)}></option>`)}
        </datalist>
      </label>`;
  }

  renderComments(task) {
    const thread = this._comments[task.id] || { state: 'loading', items: [] };
    const draft = this._commentDraft || '';
    const canPost = !!draft.trim() && draft.trim().length <= COMMENT_MAX_LENGTH
      && !this._commentPosting && this.isAssigneeSelectionValid(task);
    const reassign = !!this._assigneeId && this._assigneeId !== task.assignedToID;
    const submitLabel = reassign ? 'Assign & Post' : 'Post';
    let list;
    if (thread.state === 'loading' && !thread.items.length) {
      list = html`<div class="comments-loading"><div class="spinner" aria-hidden="true"></div></div>`;
    } else if (thread.state === 'error') {
      list = html`<p class="comments-error" role="alert">${thread.error}</p>`;
    } else if (!thread.items.length) {
      list = html`<p class="comments-empty">No comments yet.</p>`;
    } else {
      list = html`
        <ul class="comment-list">
          ${thread.items.map((c) => html`
            <li class="comment">
              <div class="comment-meta">
                <span class="comment-author">${c.author || 'Unknown'}</span>
                <span class="comment-date">${formatTaskDate(c.date)}</span>
              </div>
              <p class="comment-text">${c.text}</p>
            </li>`)}
        </ul>`;
    }
    return html`
      <div class="task-comments">
        ${list}
        <form class="comment-form" @submit=${(e) => { e.preventDefault(); this.postComment(task); }}>
          <textarea
            class="comment-input"
            rows="2"
            maxlength=${COMMENT_MAX_LENGTH}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            .value=${draft}
            ?disabled=${this._commentPosting}
            @input=${(e) => { this._commentDraft = e.target.value; }}
            @keydown=${(e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.postComment(task);
    }
  }}></textarea>
          ${this._commentError ? html`<p class="comments-error" role="alert">${this._commentError}</p>` : nothing}
          ${this._commentNotice
    ? html`<p class="comment-notice" role="status">${this._commentNotice}</p>` : nothing}
          ${this._usersState === 'loading'
    ? html`<p class="comments-empty" role="status">Loading Workfront users…</p>` : nothing}
          ${this._usersState === 'error' ? html`
            <p class="comments-error" role="alert">${this._usersError}</p>
            <button type="button" @click=${this.loadWorkfrontUsers}>Retry loading users</button>
          ` : nothing}
          <div class="comment-user-fields">
            ${this.renderUserPicker(task, 'tag')}
            ${this.renderUserPicker(task, 'assign')}
          </div>
          ${this._mentionedUsers.length ? html`
            <div class="comment-mentions" aria-label="Tagged users">
              ${this._mentionedUsers.map((user) => html`
                <button type="button" ?disabled=${this._commentPosting}
                  aria-label=${`Remove tag for ${user.name || user.ID}`}
                  @click=${() => {
    this._mentionedUsers = this._mentionedUsers.filter((item) => item.ID !== user.ID);
  }}>${user.name || user.ID} (remove tag)</button>`)}
            </div>` : nothing}
          <div class="comment-form-actions">
            <button type="submit" class="comment-submit" ?disabled=${!canPost}>
              ${this._commentPosting ? 'Posting…' : submitLabel}
            </button>
          </div>
        </form>
      </div>`;
  }

  renderTasks() {
    switch (this._tasksState) {
      case 'loading':
        return html`
          <div class="task-management-panel">
            <div class="task-management-loading">
              <div class="spinner" aria-hidden="true"></div>
              <p class="task-management-message">Loading tasks…</p>
            </div>
          </div>`;
      case 'error':
        return renderAlert(this._tasksError, { onRetry: () => this.loadTasks() });
      case 'loaded': {
        if (!this._tasks.length) {
          return html`<div class="task-management-panel"><p class="task-management-message">No tasks assigned to you.</p></div>`;
        }
        const tasks = this.filteredTasks;
        const stats = this.taskStats;
        return html`
          <div class="tasks-view">
            ${this._taskActionError ? renderAlert(this._taskActionError, {
    title: 'Couldn\'t update the task',
    onDismiss: () => { this._taskActionError = undefined; },
  }) : nothing}
            <div class="tasks-toolbar">
              <div class="scope-toggle" role="group" aria-label="Task scope">
                <button type="button" class=${this._showAllTasks ? '' : 'active'} aria-pressed=${!this._showAllTasks}
                  @click=${() => { this._showAllTasks = false; }}>This page</button>
                <button type="button" class=${this._showAllTasks ? 'active' : ''} aria-pressed=${this._showAllTasks}
                  @click=${() => { this._showAllTasks = true; }}>All tasks</button>
              </div>
              <button class="icon-btn refresh-btn" title="Refresh tasks" aria-label="Refresh tasks" @click=${this.loadTasks}>${ACTION_ICONS.refresh()}</button>
            </div>
            <div class="task-stats">
              ${[
    ['all', 'Assigned to you', stats.total],
    ['inprogress', 'In progress', stats.inProgress],
    ['due', 'Due this week', stats.dueThisWeek],
  ].map(([key, label, value]) => html`
                <button type="button" class="stat ${this._statFilter === key ? 'active' : ''}"
                  aria-pressed=${this._statFilter === key}
                  @click=${() => { this._statFilter = this._statFilter === key ? 'all' : key; }}>
                  <span class="stat-label" title=${label}>${label}</span><span class="stat-value">${value}</span>
                </button>`)}
            </div>
            <input
              class="task-search"
              type="search"
              placeholder="Search tasks…"
              .value=${this._taskQuery}
              @input=${(e) => { this._taskQuery = e.target.value; }} />
            ${tasks.length
    ? html`<ul class="task-list">${tasks.map((t) => this.renderTask(t))}</ul>`
    : html`<p class="task-management-message">${this.emptyTasksMessage}</p>`}
          </div>`;
      }
      default:
        return nothing;
    }
  }

  updateInstance(url, patch) {
    this._setup = {
      ...this._setup,
      instances: this._setup.instances.map((i) => (i.url === url ? { ...i, ...patch } : i)),
    };
  }

  async createSiteProject(inst) {
    this._setup = { ...this._setup, busy: inst.url };
    this.updateInstance(inst.url, { createError: undefined });
    try {
      const project = await createWorkfrontProject(inst.url, this._setup.repo, this.token);
      this.updateInstance(inst.url, { project });
    } catch (e) {
      this.updateInstance(inst.url, { createError: e });
    }
    this._setup = { ...this._setup, busy: '' };
  }

  renderInstanceCard(inst) {
    const { selected, repo, busy } = this._setup;
    const isSelected = inst.url === selected;
    let status = html`<span class="inst-status">Checking…</span>`;
    if (inst.status === 'error') {
      status = html`<span class="inst-status bad">Can't access – ${friendlyError(new Error(inst.error)).detail}</span>`;
    } else if (inst.status === 'ok') {
      status = inst.project
        ? html`<span class="inst-status good">✓ Project "${inst.project.name}" found</span>`
        : html`<span class="inst-status">No "${repo}" project yet</span>`;
    }
    return html`
      <li class="inst-card ${isSelected ? 'selected' : ''}">
        <label class="inst-main">
          <input type="radio" name="wf-instance" .checked=${isSelected}
            @change=${() => this.selectInstance(inst.url)}>
          <span class="inst-text">
            <span class="inst-name">${inst.label}${inst.lane ? html` <span class="inst-lane">${inst.lane}</span>` : nothing}</span>
            <a class="inst-url" href=${inst.url} target="_blank" rel="noopener">${inst.url}</a>
            ${status}
          </span>
        </label>
        ${isSelected && inst.status === 'ok' && !inst.project ? html`
          <button type="button" class="inst-create" ?disabled=${!!busy} @click=${() => this.createSiteProject(inst)}>
            ${busy === inst.url ? 'Creating…' : `Create ${repo} project`}
          </button>` : nothing}
        ${inst.createError ? renderAlert(inst.createError, {
    title: `Couldn't create the ${repo} project here`,
    onDismiss: () => this.updateInstance(inst.url, { createError: undefined }),
  }) : nothing}
      </li>`;
  }

  renderSetup() {
    const st = this._setup;
    if (!st || st.state === 'loading') return html`<p>Checking Workfront…</p>`;
    if (st.state === 'error') {
      return renderAlert(new Error(st.message), { title: 'Couldn\'t set up Workfront', onRetry: () => this.loadSetup() });
    }
    const multiple = st.instances.length > 1;
    return html`
      <div class="setup-panel">
        <h2 class="setup-title">Workfront instance</h2>
        <p class="setup-hint">
          ${multiple
    ? `Your Adobe org has access to ${st.instances.length} Workfront instances. Choose the one to use for "${st.repo}".`
    : `Workfront instance for "${st.repo}".`}
        </p>
        <ul class="inst-list">${st.instances.map((i) => this.renderInstanceCard(i))}</ul>
      </div>`;
  }

  renderActiveTab() {
    if (this._tab === 'setup') return this.renderSetup();
    return html`<div class="tasks-page">${this.renderApprovalSection()}${this.renderTasks()}</div>`;
  }

  renderTab(id, label) {
    const active = this._tab === id;
    return html`
      <button
        role="tab"
        aria-selected=${active}
        class="tab ${active ? 'active' : ''}"
        @click=${() => this.selectTab(id)}>${label}</button>`;
  }

  async firstUpdated() {
    const analyticsTaskmanagementData = [
      { key: 'eVar16', value: 'da-task-management' },
      { key: 'pageName', value: 'DATaskManagementUsageInfo' },
    ];

    try {
      if (typeof sendAnalyticsData === 'function') {
        await sendAnalyticsData(analyticsTaskmanagementData);
      } else if (typeof window.sendAnalyticsData === 'function') {
        await window.sendAnalyticsData(analyticsTaskmanagementData);
      } else {
        console.warn('sendAnalyticsData is not available');
      }
    } catch (e) {
      console.error('Task management analytics failed:', e);
    }
  }

  render() {
    if (this._allowed === undefined) return nothing; // gate not resolved yet
    if (!this._allowed) return this.renderNoAccess();

    return html`
      <div class="tabs" role="tablist">
        ${this.renderTab('tasks', 'Tasks')}
        <button
          role="tab"
          aria-selected=${this._tab === 'setup'}
          aria-label="Setup"
          title="Setup"
          class="tab tab-setup ${this._tab === 'setup' ? 'active' : ''}"
          @click=${() => this.selectTab('setup')}>${ACTION_ICONS.gear()}</button>
      </div>
      <div class="tab-panel" role="tabpanel">
        ${this.renderActiveTab()}
      </div>`;
  }
}

customElements.define('refdemo-task-management', RefDemoTaskManagement);

/* ── Init ────────────────────────────────────────────────────────────── */

(async function init() {
  const { context, token, actions } = await DA_SDK;

  const cmp = document.createElement('refdemo-task-management');
  cmp.token = token;
  cmp.context = context;
  cmp.onClose = () => actions.closeLibrary();

  document.body.append(cmp);
}());
