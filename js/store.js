/* =========================================================
   Capa de datos
   ---------------------------------------------------------
   Dos modos:
   · demo  → guarda en el navegador (localStorage). Ideal para
             probar y para mostrar sin configurar nada.
   · cloud → Supabase (Postgres + Auth + Storage), con cambios
             en vivo entre dispositivos.
   La interfaz pública es la misma en ambos modos.
   ========================================================= */

import { SUPABASE } from './config.js';
import { buildSeed, SEED_VERSION } from './seed.js';
import { compressImage, dataUrlToBlob, uid, parseLocal, addDays, ymd } from './utils.js';
import { expandActivity } from './recurrence.js';

const LS_KEY = 'pf_cartelera_demo_v1';
const SS_KEY = 'pf_cartelera_demo_session';

const TABLE = {
  activities: 'activities',
  notices: 'notices',
  birthdays: 'birthdays',
  resources: 'resources',
  contacts: 'contacts',
  albums: 'albums',
  prayers: 'prayer_requests',
  holyHours: 'holy_hours',
  serviceAssignments: 'service_assignments',
  internalEvents: 'internal_events',
  shares: 'shares',
};

const COLLECTIONS = Object.keys(TABLE);
const NAME_BY_TABLE = Object.fromEntries(Object.entries(TABLE).map(([name, table]) => [table, name]));
const recentWrites = new Map();

function markLocalWrite(table, id) {
  if (!table || !id) return;
  const key = `${table}:${id}`;
  recentWrites.set(key, Date.now());
  setTimeout(() => recentWrites.delete(key), 15000);
}

const state = {
  mode: 'demo',
  cloudError: '',
  ready: false,
  imageReady: true,
  sharesReady: true,
  birthdayCommunityReady: true,
  photoLikesReady: false,
  internalEventsReady: true,
  photoLikes: {},
  user: null,
  profile: null,
  data: {
    activities: [],
    notices: [],
    birthdays: [],
    resources: [],
    contacts: [],
    albums: [],
    prayers: [],
    holyHours: [],
    serviceAssignments: [],
    internalEvents: [],
    shares: [],
  },
  settings: {},
  loading: false,
};

let client = null;
let channel = null;
let presenceChannel = null;
let onlineDevices = 0;
const PRESENCE_DEVICE_KEY = 'pf_device_id';
const LOCAL_LIKES_KEY = 'pf_photo_likes_local_v1';
const OWN_LIKES_KEY = 'pf_photo_likes_own_v1';
const ownLikes = new Set();
const listeners = new Set();
let saveTimer = null;

/* ---------------- Suscripción a cambios ---------------- */
function emit(type = 'change', detail = {}) {
  for (const fn of listeners) {
    try {
      fn(type, detail);
    } catch (err) {
      console.error('[store] listener', err);
    }
  }
}

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* ---------------- MODO DEMO ---------------- */
function loadDemoRaw() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.seedVersion !== SEED_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistDemo() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const payload = {
      seedVersion: SEED_VERSION,
      activities: state.data.activities,
      notices: state.data.notices,
      birthdays: state.data.birthdays,
      resources: state.data.resources,
      contacts: state.data.contacts,
      albums: state.data.albums,
      prayers: state.data.prayers,
      holyHours: state.data.holyHours,
      serviceAssignments: state.data.serviceAssignments,
      internalEvents: state.data.internalEvents,
      shares: state.data.shares,
      settings: state.settings,
    };
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn('[store] no se pudo guardar en el navegador', err);
      emit('error', {
        message: 'El almacenamiento del navegador está lleno. Borra fotos antiguas o conecta Supabase.',
      });
    }
  }, 60);
}

function initDemo() {
  const saved = loadDemoRaw();
  const seed = saved || buildSeed();
  for (const name of COLLECTIONS) state.data[name] = Array.isArray(seed[name]) ? seed[name] : [];
  state.settings = seed.settings || {};
  state.mode = 'demo';
  state.ready = true;
  loadPhotoLikes();

  try {
    const session = JSON.parse(sessionStorage.getItem(SS_KEY) || 'null');
    if (session) {
      state.user = { id: 'demo-user', email: session.email };
      state.profile = { id: 'demo-user', full_name: session.name || 'Coordinador de prueba', role: 'admin', demo: true };
    }
  } catch {
    /* sin sesión */
  }

  if (!saved) persistDemo();
}

function demoUpsert(name, row) {
  const list = state.data[name] || (state.data[name] = []);
  const idx = list.findIndex((item) => item.id === row.id);
  if (idx >= 0) list[idx] = { ...list[idx], ...row };
  else list.unshift(row);
  persistDemo();
}

/* ---------------- MODO CLOUD (Supabase) ---------------- */
export function isCloudConfigured() {
  return Boolean(SUPABASE.url && SUPABASE.anonKey);
}

export function imagesReady() {
  return state.mode === 'cloud' ? Boolean(state.imageReady) : true;
}

export function birthdayCommunityReady() {
  return state.mode === 'cloud' ? Boolean(state.birthdayCommunityReady) : true;
}

export function onlineCount() {
  return onlineDevices;
}

function deviceId() {
  try {
    let id = localStorage.getItem(PRESENCE_DEVICE_KEY);
    if (!id) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `device-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(PRESENCE_DEVICE_KEY, id);
    }
    return id;
  } catch {
    return `device-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

function refreshPresence() {
  if (!presenceChannel) return;
  const states = presenceChannel.presenceState() || {};
  const devices = new Set();
  Object.values(states).flat().forEach((item) => {
    if (item?.device) devices.add(item.device);
  });
  if (devices.size === onlineDevices) return;
  onlineDevices = devices.size;
  emit('presence', { count: onlineDevices });
}

function trackPresence() {
  if (!presenceChannel || document.visibilityState !== 'visible') return;
  presenceChannel.track({
    device: deviceId(),
    online_at: new Date().toISOString(),
  }).catch(() => {});
}

function startPresence() {
  if (state.mode !== 'cloud' || !client || presenceChannel) return;
  presenceChannel = client.channel('pastoral-familiar-presence', {
    config: {
      presence: {
        key: `device-tab-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      },
    },
  });
  presenceChannel
    .on('presence', { event: 'sync' }, refreshPresence)
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        trackPresence();
        refreshPresence();
      }
    });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      trackPresence();
    } else {
      presenceChannel?.untrack().catch(() => {});
    }
  });
  window.addEventListener('pagehide', () => {
    presenceChannel?.untrack().catch(() => {});
  });
}

function localLikeCounts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_LIKES_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalLikeCounts() {
  try {
    localStorage.setItem(LOCAL_LIKES_KEY, JSON.stringify(state.photoLikes));
  } catch {
    /* sin almacenamiento local */
  }
}

function loadOwnLikes() {
  ownLikes.clear();
  try {
    const list = JSON.parse(localStorage.getItem(OWN_LIKES_KEY) || '[]');
    if (Array.isArray(list)) list.forEach((key) => ownLikes.add(String(key)));
  } catch {
    /* lista vacía */
  }
}

function saveOwnLikes() {
  try {
    localStorage.setItem(OWN_LIKES_KEY, JSON.stringify([...ownLikes]));
  } catch {
    /* sin almacenamiento local */
  }
}

export function photoLikeCount(albumId, photoId) {
  return Number(state.photoLikes[`${albumId}|${photoId}`]) || 0;
}

export function photoLiked(albumId, photoId) {
  return ownLikes.has(`${albumId}|${photoId}`);
}

export async function loadPhotoLikes() {
  loadOwnLikes();
  if (state.mode === 'cloud' && client) {
    try {
      const { data, error } = await client.rpc('photo_like_counts');
      if (error) throw error;
      const map = {};
      (data || []).forEach((row) => {
        map[`${row.album_id}|${row.photo_key}`] = Number(row.likes) || 0;
      });
      state.photoLikes = map;
      state.photoLikesReady = true;
      return;
    } catch {
      state.photoLikesReady = false;
    }
  }
  state.photoLikes = localLikeCounts();
}

export async function togglePhotoLike(albumId, photoId) {
  const key = `${albumId}|${photoId}`;
  const wasLiked = ownLikes.has(key);

  if (state.mode === 'cloud' && state.photoLikesReady) {
    const { data, error } = await client.rpc('toggle_photo_like', {
      p_album_id: albumId,
      p_photo_key: photoId,
      p_visitor_id: deviceId(),
    });
    if (error) throw new Error(error.message || 'No se pudo guardar el corazón.');
    state.photoLikes[key] = Number(data) || 0;
  } else {
    const count = Math.max(0, (Number(state.photoLikes[key]) || 0) + (wasLiked ? -1 : 1));
    state.photoLikes[key] = count;
    saveLocalLikeCounts();
  }

  if (wasLiked) ownLikes.delete(key);
  else ownLikes.add(key);
  saveOwnLikes();

  const result = { liked: !wasLiked, count: Number(state.photoLikes[key]) || 0 };
  emit('photoLikes', { key, ...result });
  return result;
}

async function initCloud() {
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  client = mod.createClient(SUPABASE.url, SUPABASE.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  state.mode = 'cloud';

  const { data } = await client.auth.getSession();
  if (data?.session?.user) {
    state.user = { id: data.session.user.id, email: data.session.user.email };
    await loadProfile();
  }

  await refresh();

  // La columna image_url es nueva. Si aún no se ejecutó add-images.sql,
  // ocultamos el campo de imagen en vez de romper el guardado.
  try {
    const [a, n] = await Promise.all([
      client.from('activities').select('image_url').limit(1),
      client.from('notices').select('image_url').limit(1),
    ]);
    state.imageReady = !a.error && !n.error;
  } catch {
    state.imageReady = false;
  }

  try {
    const { error } = await client.from('birthdays').select('community').limit(1);
    state.birthdayCommunityReady = !error;
  } catch {
    state.birthdayCommunityReady = false;
  }

  await loadPhotoLikes();

  client.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_OUT') {
      state.user = null;
      state.profile = null;
      state.data.internalEvents = [];
    } else if (session?.user) {
      state.user = { id: session.user.id, email: session.user.email };
      await loadProfile();
    }
    emit('auth');
  });

  channel = client
    .channel('pastoral-familiar-realtime')
    .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
      refresh().catch((err) => console.warn('[store] realtime', err));
      if (!payload?.table) return;
      const name = NAME_BY_TABLE[payload.table];
      if (!name) return;
      const id = payload.new?.id || payload.old?.id;
      const key = `${payload.table}:${id}`;
      const localWrite = recentWrites.get(key);
      if (localWrite && Date.now() - localWrite < 15000) return;
      emit('realtime', { name, eventType: payload.eventType, row: payload.new || payload.old });
    })
    .subscribe();

  startPresence();
}

async function loadProfile() {
  if (!state.user || !client) return;
  try {
    const { data, error } = await client
      .from('profiles')
      .select('id, full_name, role, phone')
      .eq('id', state.user.id)
      .maybeSingle();
    if (error) throw error;
    state.profile = data || { id: state.user.id, full_name: state.user.email, role: 'viewer' };
  } catch (err) {
    console.warn('[store] perfil', err);
    state.profile = { id: state.user.id, full_name: state.user.email, role: 'viewer' };
  }
}

async function fetchTable(name) {
  const { data, error } = await client.from(TABLE[name]).select('*');
  if (error) {
    const err = new Error(`No se pudo leer "${name}": ${error.message}`);
    err.code = error.code;
    throw err;
  }
  return data || [];
}

async function fetchShares() {
  try {
    const rows = await fetchTable('shares');
    state.sharesReady = true;
    return rows;
  } catch (err) {
    if (err.code === '42P01' || err.code === 'PGRST205' || /schema cache|does not exist/i.test(err.message)) {
      state.sharesReady = false;
      return [];
    }
    throw err;
  }
}

async function fetchSettings() {
  const { data, error } = await client.from('settings').select('key, value');
  if (error) {
    if (error.code === '42P01') return {};
    throw error;
  }
  const out = {};
  for (const row of data || []) out[row.key] = row.value;
  return out;
}

async function fetchInternalEvents() {
  // El público nunca debe consultar la tabla privada: RLS la niega y
  // además no tiene por qué conocer su existencia. Solo un editor
  // autenticado la solicita. Un fallo aquí nunca bloquea datos públicos.
  if (!canEdit()) {
    state.internalEventsReady = true;
    return [];
  }
  try {
    const rows = await fetchTable('internalEvents');
    state.internalEventsReady = true;
    return rows;
  } catch (err) {
    state.internalEventsReady = false;
    console.warn('[store] reuniones internas no disponibles', err?.message || err);
    return [];
  }
}

async function refresh({ emitChange = true } = {}) {
  if (state.mode !== 'cloud' || !client) return;
  state.loading = true;
  try {
    const [activities, notices, birthdays, resources, contacts, albums, prayers, holyHours, serviceAssignments, internalEvents, shares, settings] = await Promise.all([
      fetchTable('activities'),
      fetchTable('notices'),
      fetchTable('birthdays'),
      fetchTable('resources'),
      fetchTable('contacts'),
      fetchTable('albums'),
      fetchTable('prayers'),
      fetchTable('holyHours'),
      fetchTable('serviceAssignments'),
      fetchInternalEvents(),
      fetchShares(),
      fetchSettings(),
    ]);
    state.data = { activities, notices, birthdays, resources, contacts, albums, prayers, holyHours, serviceAssignments, internalEvents, shares };
    state.settings = settings || {};
    if (emitChange) emit('change', { source: 'cloud' });
  } catch (err) {
    console.error('[store] refresh', err);
    emit('error', { message: err.message });
  } finally {
    state.loading = false;
    state.ready = true;
    emit('ready');
  }
}

/**
 * Vuelve a leer la nube sin repintar si nada cambió.
 * Devuelve true cuando hay datos nuevos.
 */
export async function refreshNow() {
  if (state.mode !== 'cloud' || !client) return false;
  const before = JSON.stringify(state.data) + JSON.stringify(state.settings);
  await refresh({ emitChange: false });
  const after = JSON.stringify(state.data) + JSON.stringify(state.settings);
  if (before === after) return false;
  emit('change', { source: 'poll' });
  return true;
}

/* ---------------- Arranque ---------------- */
export async function boot() {
  if (isCloudConfigured()) {
    try {
      await initCloud();
      state.ready = true;
      return state.mode;
    } catch (err) {
      console.error('[store] fallo al conectar Supabase', err);
      state.cloudError = err?.message || 'No se pudo conectar con Supabase.';
      state.mode = 'demo';
    }
  }
  initDemo();
  return state.mode;
}

/* ---------------- Lectura ---------------- */
export function all(name) {
  return state.data[name] || [];
}

export function byId(name, id) {
  return all(name).find((item) => item.id === id) || null;
}

function sortActivities(list) {
  return [...list].sort((a, b) => {
    const da = parseLocal(a.starts_at);
    const db = parseLocal(b.starts_at);
    return (da?.getTime() || 0) - (db?.getTime() || 0);
  });
}

export function publicList(name) {
  const list = all(name);
  const now = Date.now();
  switch (name) {
    case 'activities':
      return sortActivities(list.filter((i) => !i.status || i.status === 'approved'));
    case 'notices': {
      const visible = list.filter((i) => (!i.status || i.status === 'approved'));
      const active = visible.filter((i) => {
        if (!i.expires_at) return true;
        const exp = parseLocal(i.expires_at);
        return !exp || exp.getTime() > now - 86400000;
      });
      return active.sort((a, b) => {
        if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
        return (parseLocal(b.published_at)?.getTime() || 0) - (parseLocal(a.published_at)?.getTime() || 0);
      });
    }
    case 'birthdays':
      return [...list].sort((a, b) => {
        const da = parseLocal(a.date) || new Date(0);
        const db = parseLocal(b.date) || new Date(0);
        const ka = (da.getMonth() + 1) * 100 + da.getDate();
        const kb = (db.getMonth() + 1) * 100 + db.getDate();
        return ka - kb;
      });
    case 'resources':
      return [...list]
        .filter((i) => !i.status || i.status === 'approved')
        .sort((a, b) => String(a.category).localeCompare(String(b.category), 'es'));
    case 'contacts':
      return [...list].sort((a, b) => (a.sort ?? 99) - (b.sort ?? 99));
    case 'albums':
      return [...list]
        .filter((i) => !i.status || i.status === 'approved')
        .sort((a, b) => (parseLocal(b.date)?.getTime() || 0) - (parseLocal(a.date)?.getTime() || 0));
    case 'prayers':
      return [...list]
        .filter((i) => i.status === 'approved' && i.visibility === 'public')
        .sort((a, b) => (parseLocal(b.created_at)?.getTime() || 0) - (parseLocal(a.created_at)?.getTime() || 0));
    case 'shares':
      return [...list]
        .filter((i) => !i.status || i.status === 'approved')
        .sort((a, b) => (parseLocal(b.created_at)?.getTime() || 0) - (parseLocal(a.created_at)?.getTime() || 0));
    case 'internalEvents':
      return [];
    default:
      return [...list];
  }
}

/** Todos los registros (incluye pendientes). Solo para el panel. */
export function every(name) {
  if (name === 'activities') return sortActivities(all(name));
  if (name === 'birthdays') return publicList('birthdays');
  if (name === 'contacts') return publicList('contacts');
  return all(name);
}

export function pendingCount() {
  const count = (name) => all(name).filter((i) => i.status === 'pending').length;
  return count('activities') + count('notices') + count('prayers') + count('shares');
}

/** Actividades próximas (incluye las fechas recurrentes), primeras `limit`. */
export function upcoming(limit = 5) {
  const now = new Date(Date.now() - 3 * 3600 * 1000);
  const end = addDays(now, 180);
  return activitiesInRange(now, end)
    .filter((a) => {
      const d = parseLocal(a.starts_at);
      return d && d >= now;
    })
    .slice(0, limit);
}

export function nextActivity() {
  return upcoming(1)[0] || null;
}

/** Próximas fechas sin repetir la misma actividad recurrente. */
export function upcomingUnique(limit = 5) {
  const seen = new Set();
  const out = [];
  for (const item of upcoming(200)) {
    const key = item.occurrence_of || item.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

export function activitiesOn(date) {
  const iso = date instanceof Date ? date : parseLocal(date);
  if (!iso) return [];
  const start = new Date(iso.getFullYear(), iso.getMonth(), iso.getDate(), 0, 0, 0);
  const end = new Date(iso.getFullYear(), iso.getMonth(), iso.getDate(), 23, 59, 59);
  return activitiesInRange(start, end);
}

/** Asignaciones de comunidad en un rango (kind: 'viernes' | 'domingo'). */
export function assignmentsForRange(kind, start, end) {
  return all('serviceAssignments').filter((item) => {
    if (kind && item.kind !== kind) return false;
    const date = parseLocal(item.date);
    return date && date >= start && date <= end;
  });
}

export function assignmentMap(kind, start, end) {
  const map = new Map();
  for (const item of assignmentsForRange(kind, start, end)) {
    map.set(String(item.date).slice(0, 10), item.community);
  }
  return map;
}

/** Próximas asignaciones de servicio, ordenadas por fecha. */
export function upcomingServiceAssignments(limit = 6) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return all('serviceAssignments')
    .map((item) => ({ ...item, _date: parseLocal(item.date) }))
    .filter((item) => item._date && item._date >= today)
    .sort((a, b) => a._date - b._date)
    .slice(0, limit);
}

/** Comunidad asignada a una misa concreta según su fecha. */
export function serviceCommunityFor(activity, startIso) {
  if (!activity || activity.category !== 'misa' || !startIso) return '';
  const kind =
    activity.recurrence === 'weekly'
      ? 'viernes'
      : activity.recurrence === 'monthly_first_sunday'
        ? 'domingo'
        : '';
  if (!kind) return '';
  const date = parseLocal(startIso);
  if (!date) return '';
  const key = ymd(date);
  const match = all('serviceAssignments').find(
    (item) => item.kind === kind && String(item.date).slice(0, 10) === key
  );
  return match ? match.community : '';
}

export function activitiesInRange(start, end) {
  const expanded = all('activities')
    .filter((a) => !a.status || a.status === 'approved')
    .flatMap((a) => expandActivity(a, start, end));

  const fridays = assignmentMap('viernes', start, end);
  const sundays = assignmentMap('domingo', start, end);

  const withCommunity = expanded.map((a) => {
    if (a.category !== 'misa') return a;
    const kind =
      a.recurrence === 'weekly' ? 'viernes' : a.recurrence === 'monthly_first_sunday' ? 'domingo' : '';
    if (!kind) return a;
    const date = parseLocal(a.starts_at);
    if (!date) return a;
    const community = (kind === 'viernes' ? fridays : sundays).get(ymd(date));
    return { ...a, community: community || '' };
  });

  return sortActivities(withCommunity);
}

/* ---------------- Reuniones internas (solo coordinadores) ---------------- */
export function internalEventsReady() {
  return state.mode !== 'cloud' || state.internalEventsReady;
}

export function internalEventsInRange(start, end) {
  if (!canEdit() || !internalEventsReady()) return [];
  const expanded = all('internalEvents').flatMap((item) => expandActivity(item, start, end));
  return sortActivities(expanded.map((item) => ({ ...item, _internal: true, category: 'reunion' })));
}

export function internalEventsOn(date) {
  const iso = date instanceof Date ? date : parseLocal(date);
  if (!iso) return [];
  const start = new Date(iso.getFullYear(), iso.getMonth(), iso.getDate(), 0, 0, 0);
  const end = new Date(iso.getFullYear(), iso.getMonth(), iso.getDate(), 23, 59, 59);
  return internalEventsInRange(start, end);
}

export function internalEventById(id) {
  if (!canEdit()) return null;
  const event = all('internalEvents').find((item) => item.id === id);
  return event ? { ...event, _internal: true, category: 'reunion' } : null;
}

const INTERNAL_REMINDERS_KEY = 'pf_recordatorios_internos_v1';

function reminderStoreKey() {
  return `${INTERNAL_REMINDERS_KEY}_${state.profile?.id || 'demo'}`;
}

function readDismissedReminders() {
  try {
    const value = JSON.parse(localStorage.getItem(reminderStoreKey()) || '[]');
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

export function internalRemindersDue(now = new Date()) {
  if (!canEdit() || !internalEventsReady()) return [];
  const dismissed = readDismissedReminders();
  return all('internalEvents')
    .map((event) => {
      const start = parseLocal(event.starts_at);
      if (!start || event.reminder === false) return null;
      const reminderAt = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1, 8, 0, 0);
      if (now.getTime() < reminderAt.getTime() || now.getTime() >= start.getTime()) return null;
      const key = `${event.id}:${ymd(start)}`;
      if (dismissed.has(key)) return null;
      const sameDay = now.getFullYear() === start.getFullYear() && now.getMonth() === start.getMonth() && now.getDate() === start.getDate();
      return { ...event, _internal: true, _category: 'reunion', _reminderKey: key, _when: sameDay ? 'Hoy' : 'Mañana' };
    })
    .filter(Boolean);
}

export function dismissInternalReminder(id) {
  const event = all('internalEvents').find((item) => item.id === id);
  const start = event && parseLocal(event.starts_at);
  if (!event || !start) return;
  const seen = readDismissedReminders();
  seen.add(`${event.id}:${ymd(start)}`);
  try {
    localStorage.setItem(reminderStoreKey(), JSON.stringify([...seen].slice(-100)));
  } catch {
    /* si el navegador no permite almacenamiento, se volverá a mostrar */
  }
}

/** Horarios del Santísimo de un mes ("YYYY-MM"). */
export function holyHoursFor(monthKey) {
  return all('holyHours')
    .filter((item) => String(item.month || '').slice(0, 7) === monthKey)
    .sort(
      (a, b) =>
        (a.sort ?? 0) - (b.sort ?? 0) ||
        String(a.start_time || '').localeCompare(String(b.start_time || ''))
    );
}

/** Cumpleaños del mes actual (o del mes indicado 0-11). */
export function birthdaysInMonth(month = new Date().getMonth()) {
  return publicList('birthdays').filter((b) => {
    const d = parseLocal(b.date);
    return d && d.getMonth() === month;
  });
}

/* ---------------- Escritura ---------------- */
function storagePathFromUrl(url) {
  const marker = '/storage/v1/object/public/media/';
  const value = String(url || '');
  const index = value.indexOf(marker);
  if (index < 0) return null;
  return decodeURIComponent(value.slice(index + marker.length).split('?')[0]);
}

async function deleteMediaUrls(urls) {
  if (!client) return;
  const paths = [...new Set((urls || []).map(storagePathFromUrl).filter(Boolean))];
  if (!paths.length) return;
  const { error } = await client.storage.from('media').remove(paths);
  if (error) console.warn('[store] no se pudieron borrar archivos del bucket', error.message);
}

function cleanPayload(row, { forInsert = false } = {}) {
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    if (forInsert && key === 'id') continue;
    if (key === 'created_at' && !forInsert) continue;
    if (value === undefined) continue;
    out[key] = value;
  }
  return out;
}

export async function create(name, row) {
  const nowIso = new Date().toISOString();
  const payload = cleanPayload({ ...row, created_at: row.created_at || nowIso }, { forInsert: true });

  if (state.mode === 'demo') {
    const record = { ...payload, id: row.id || uid(name) };
    demoUpsert(name, record);
    emit('change', { source: 'demo', name, action: 'create' });
    return record;
  }

  // En la nube, created_at lo pone la base de datos con su valor por defecto.
  // Así también funciona en tablas que no tienen esa columna (por ejemplo, resources).
  delete payload.created_at;

  const { data, error } = await client.from(TABLE[name]).insert(payload).select().single();
  if (error) throw new Error(friendlyDbError(error, name));
  markLocalWrite(TABLE[name], data?.id);
  await refresh();
  return data;
}

export async function submitPublic(name, row) {
  if (state.mode === 'demo') return create(name, row);
  const payload = cleanPayload(row);
  delete payload.id;
  delete payload.created_at;
  const { error } = await client.from(TABLE[name]).insert(payload);
  if (error) throw new Error(friendlyDbError(error, name));
  await refresh();
  return { ...row };
}

export async function update(name, id, patch) {
  const payload = cleanPayload(patch);
  const before = name === 'albums' ? byId('albums', id) : null;
  if (state.mode === 'demo') {
    const current = byId(name, id);
    if (!current) throw new Error('No se encontró el registro.');
    demoUpsert(name, { ...current, ...payload });
    emit('change', { source: 'demo', name, action: 'update' });
    return { ...current, ...payload };
  }

  const { data, error } = await client.from(TABLE[name]).update(payload).eq('id', id).select().single();
  if (error) throw new Error(friendlyDbError(error, name));
  markLocalWrite(TABLE[name], id);
  await refresh();

  if (name === 'albums' && before && Array.isArray(payload.photos)) {
    const keep = new Set(payload.photos.map((p) => p.url).filter(Boolean));
    const removed = (before.photos || []).map((p) => p.url).filter((url) => url && !keep.has(url));
    await deleteMediaUrls(removed);
  }

  return data;
}

export async function remove(name, id) {
  const album = name === 'albums' ? byId('albums', id) : null;
  if (state.mode === 'demo') {
    state.data[name] = all(name).filter((item) => item.id !== id);
    persistDemo();
    emit('change', { source: 'demo', name, action: 'remove' });
    return true;
  }
  const { error } = await client.from(TABLE[name]).delete().eq('id', id);
  if (error) throw new Error(friendlyDbError(error, name));
  markLocalWrite(TABLE[name], id);
  await refresh();
  if (album) await deleteMediaUrls((album.photos || []).map((p) => p.url));
  return true;
}

export async function setStatus(name, id, status) {
  return update(name, id, { status });
}

export async function incrementPrayer(id) {
  const row = byId('prayers', id);
  if (!row) return;
  if (state.mode === 'demo') {
    await update('prayers', id, { prayers: (row.prayers || 0) + 1 });
    return;
  }
  const { error } = await client.rpc('increment_prayer', { prayer_id: id });
  if (error) {
    await update('prayers', id, { prayers: (row.prayers || 0) + 1 });
    return;
  }
  await refresh();
}

/* ---------------- Ajustes del sitio ---------------- */
export async function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };

  if (state.mode === 'demo') {
    persistDemo();
    emit('change', { source: 'demo', name: 'settings' });
    return state.settings;
  }

  const rows = Object.entries(patch).map(([key, value]) => ({ key, value }));
  const { error } = await client.from('settings').upsert(rows, { onConflict: 'key' });
  if (error) throw new Error(friendlyDbError(error, 'settings'));
  await refresh();
  return state.settings;
}

/* ---------------- Imágenes ---------------- */
export async function uploadImage(file) {
  if (!file) throw new Error('No seleccionaste ninguna imagen.');

  if (state.mode === 'demo') {
    return compressImage(file, 1400, 0.82);
  }

  let blob = file;
  let ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  let contentType = file.type || 'image/jpeg';

  try {
    const compressed = await compressImage(file, 1600, 0.82, 'image/webp');
    blob = dataUrlToBlob(compressed);
    const mime = blob.type || 'image/jpeg';
    ext = mime.includes('webp') ? 'webp' : mime.includes('png') ? 'png' : 'jpg';
    contentType = mime;
  } catch (err) {
    console.warn('[store] no se pudo comprimir la imagen; se sube el original', err);
  }

  const path = `galeria/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await client.storage.from('media').upload(path, blob, {
    cacheControl: '3600',
    upsert: false,
    contentType,
  });
  if (error) {
    throw new Error(
      'No se pudo subir la imagen. Revisa que el bucket "media" exista y sea público (ver docs/GUIA-SUPABASE.md).'
    );
  }
  const { data } = client.storage.from('media').getPublicUrl(path);
  return data.publicUrl;
}

/* ---------------- Audio de la página ---------------- */
export async function uploadAudio(file) {
  if (!file) throw new Error('No seleccionaste ningún audio.');

  const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
  const allowedExt = ['mp3', 'ogg', 'wav', 'm4a', 'aac'];
  const allowedMime = ['audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a', 'audio/aac'];
  if (!allowedExt.includes(ext) && !allowedMime.includes(file.type)) {
    throw new Error('Usa un archivo MP3, OGG, WAV o M4A.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('El audio no puede pesar más de 5 MB.');
  }

  if (state.mode === 'demo') {
    return URL.createObjectURL(file);
  }

  const path = `audio/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await client.storage.from('media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'audio/mpeg',
  });
  if (error) {
    throw new Error(
      'No se pudo subir la canción. Revisa que el bucket "media" exista y permita archivos de audio (ver docs/GUIA-SUPABASE.md).'
    );
  }
  const { data } = client.storage.from('media').getPublicUrl(path);
  return data.publicUrl;
}

/* ---------------- Autenticación ---------------- */
const ROLE_LABELS = {
  admin: 'Administrador',
  editor: 'Coordinador',
  coordinador: 'Coordinador',
  viewer: 'Solo lectura',
};

export async function storageUsage() {
  if (state.mode !== 'cloud' || !client) return null;
  let offset = 0;
  let bytes = 0;
  let count = 0;
  for (let page = 0; page < 50; page++) {
    const { data, error } = await client.storage.from('media').list('galeria', { limit: 100, offset });
    if (error) throw new Error(`No se pudo leer el almacenamiento: ${error.message}`);
    if (!data?.length) break;
    for (const item of data) {
      if (!item.name || item.name.startsWith('.')) continue;
      bytes += Number(item.metadata?.size || item.metadata?.contentLength || 0);
      count += 1;
    }
    if (data.length < 100) break;
    offset += 100;
  }
  return { bytes, count, limit: 1024 * 1024 * 1024 };
}

export function roleLabel() {
  return ROLE_LABELS[state.profile?.role] || 'Invitado';
}

export function canEdit() {
  const role = state.profile?.role;
  return role === 'admin' || role === 'editor' || role === 'coordinador';
}

export function isAuthenticated() {
  return Boolean(state.user);
}

const LOGIN_DOMAIN = 'coordinadores.pastoralfamiliar.org';

/** Convierte un correo o un teléfono (8 dígitos o 503 + 8) en el correo de acceso. */
export function loginEmail(identifier) {
  const clean = String(identifier || '').trim();
  if (!clean) return '';
  if (clean.includes('@')) return clean.toLowerCase();
  const digits = clean.replace(/\D/g, '');
  const phone = digits.length === 8 ? `503${digits}` : digits;
  if (phone.length !== 11 || !phone.startsWith('503')) return '';
  return `${phone}@${LOGIN_DOMAIN}`;
}

export async function signIn(identifier, password) {
  const email = loginEmail(identifier);
  if (!email || !password) {
    return { ok: false, error: 'Escribe tu correo o número de teléfono, y tu contraseña.' };
  }

  if (state.mode === 'demo') {
    const display = String(identifier).includes('@')
      ? email.split('@')[0].replace(/[._-]/g, ' ')
      : String(identifier).trim();
    state.user = { id: 'demo-user', email };
    state.profile = {
      id: 'demo-user',
      full_name: display,
      role: 'admin',
      demo: true,
    };
    sessionStorage.setItem(SS_KEY, JSON.stringify({ email, name: display }));
    emit('auth');
    return { ok: true };
  }

  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }
  await loadProfile();
  await refresh();
  emit('auth');
  return { ok: true };
}

export async function changePassword(newPassword) {
  if (state.mode !== 'cloud' || !client) {
    throw new Error('Conecta Supabase para cambiar la contraseña.');
  }
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw new Error(translateAuthError(error.message));
  return true;
}

export async function signOut() {
  if (state.mode === 'demo') {
    state.user = null;
    state.profile = null;
    state.data.internalEvents = [];
    sessionStorage.removeItem(SS_KEY);
    emit('auth');
    return;
  }
  await client.auth.signOut();
  state.user = null;
  state.profile = null;
  state.data.internalEvents = [];
  emit('auth');
}

function translateAuthError(message = '') {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Correo/teléfono o contraseña incorrectos.';
  if (m.includes('email not confirmed')) return 'Tu correo aún no está confirmado. Revisa tu bandeja.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  return message || 'No se pudo iniciar sesión.';
}

function friendlyDbError(error, name) {
  if (error.code === '42501' || /row-level security/i.test(error.message)) {
    return 'No tienes permiso para esta acción. Inicia sesión como coordinador.';
  }
  if (error.code === 'PGRST205' || error.code === '42P01') {
    return `La tabla "${TABLE[name] || name}" no existe. Ejecuta supabase/schema.sql en tu proyecto.`;
  }
  return error.message || 'Ocurrió un error al guardar.';
}

/* ---------------- Demo ---------------- */
export async function resetDemo() {
  if (state.mode !== 'demo') throw new Error('Solo disponible en modo demo.');
  localStorage.removeItem(LS_KEY);
  const seed = buildSeed();
  for (const name of COLLECTIONS) state.data[name] = seed[name] || [];
  state.settings = seed.settings || {};
  persistDemo();
  emit('change', { source: 'demo', reset: true });
}

export const store = {
  get mode() { return state.mode; },
  get cloudError() { return state.cloudError; },
  get ready() { return state.ready; },
  get imagesReady() { return imagesReady(); },
  get sharesReady() { return state.sharesReady; },
  get loading() { return state.loading; },
  get user() { return state.user; },
  get profile() { return state.profile; },
  get settings() { return state.settings; },
  get data() { return state.data; },
  all,
  byId,
  every,
  publicList,
  pendingCount,
  upcoming,
  nextActivity,
  upcomingUnique,
  activitiesOn,
  activitiesInRange,
  internalEventsReady,
  internalEventsInRange,
  internalEventsOn,
  internalEventById,
  internalRemindersDue,
  dismissInternalReminder,
  birthdaysInMonth,
  holyHoursFor,
  assignmentsForRange,
  upcomingServiceAssignments,
  serviceCommunityFor,
  create,
  update,
  remove,
  submitPublic,
  setStatus,
  incrementPrayer,
  saveSettings,
  uploadImage,
  uploadAudio,
  storageUsage,
  refreshNow,
  birthdayCommunityReady,
  onlineCount,
  photoLikeCount,
  photoLiked,
  loadPhotoLikes,
  togglePhotoLike,
  signIn,
  signOut,
  changePassword,
  canEdit,
  isAuthenticated,
  roleLabel,
  resetDemo,
  refresh,
};
