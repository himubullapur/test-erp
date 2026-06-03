import { useSyncExternalStore } from 'react'
import {
  assignDemoFacultyTimetableSlots,
  buildSeed,
  buildDemoSeed,
  buildBootstrapAdmin,
  ensureExtendedModules,
  defaultAcademicBatches,
  type SeedData,
} from './seed'
import { repairStudentsPhaseDepartments } from './academic'
import { repairStudentBatchData } from './batches'
import { isFirebaseConfigured } from '@/firebase/config'
import {
  FIRESTORE_COLLECTIONS,
  loadFromFirestore,
  replaceFirestoreCollections,
  seedFirestore,
  syncFirestoreCollections,
} from '@/firebase/firestore'

const STORAGE_KEY = 'jjmmc-erp-data-v8'
const DIRTY_KEY = 'jjmmc-erp-data-v8-dirty'
/** Set when the user explicitly clears data — skips auto demo seed on reload. */
const PREFER_EMPTY_KEY = 'jjmmc-erp-prefer-empty'

function markDirty() {
  try {
    localStorage.setItem(DIRTY_KEY, '1')
  } catch {
    // ignore
  }
}

function clearDirty() {
  try {
    localStorage.removeItem(DIRTY_KEY)
  } catch {
    // ignore
  }
}

function isDirty(): boolean {
  try {
    return localStorage.getItem(DIRTY_KEY) === '1'
  } catch {
    return false
  }
}

function ensureBootstrapAdmin(data: SeedData) {
  if (!Array.isArray(data.users)) data.users = []
  if (data.users.some((u) => u.role === 'admin')) return
  data.users.push(buildBootstrapAdmin())
}

function repairDemoTimetableIfNeeded(data: SeedData): boolean {
  if (!data.timetable?.length || !data.faculty?.length) return false
  const demoFac = data.faculty.find((f) => f.email === 'faculty@jjmmc.edu.in')
  if (demoFac && data.timetable.some((t) => t.facultyId === demoFac.id)) return false
  assignDemoFacultyTimetableSlots(data.timetable, data.faculty)
  return true
}

function ensureMastersShape(data: SeedData) {
  if (!Array.isArray(data.batches)) (data as SeedData).batches = []
  if (!Array.isArray(data.rooms)) (data as SeedData).rooms = []
  if (!Array.isArray(data.subjectProjects)) (data as SeedData).subjectProjects = []
  if (!Array.isArray(data.payroll)) (data as SeedData).payroll = []
  ensureExtendedModules(data)
  ensureBootstrapAdmin(data)
  repairDemoTimetableIfNeeded(data)
}

function isDatasetEmpty(data: SeedData): boolean {
  return !data.students?.length && !data.faculty?.length
}

function prefersEmptyDataset(): boolean {
  try {
    return localStorage.getItem(PREFER_EMPTY_KEY) === '1'
  } catch {
    return false
  }
}

function persistDataset(data: SeedData): SeedData {
  ensureMastersShape(data)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // ignore quota errors
  }
  return data
}

function createEmptyDataset(): SeedData {
  return persistDataset(buildSeed())
}

function createDemoDataset(): SeedData {
  const demo = buildDemoSeed()
  if (demo.students?.length) repairStudentsPhaseDepartments(demo.students)
  return persistDataset(demo)
}

/** Merge Firestore payload onto local without wiping non-empty local collections. */
function mergeRemoteSeed(local: SeedData, remote: Partial<SeedData>): SeedData {
  type Entity = { id: string }
  const merged: SeedData = {
    ...local,
    departments: local.departments?.length ? local.departments : remote.departments ?? local.departments,
    years: local.years?.length ? local.years : remote.years ?? local.years,
    clinicalDepartments: local.clinicalDepartments?.length
      ? local.clinicalDepartments
      : remote.clinicalDepartments ?? local.clinicalDepartments,
    clinicalBatches: local.clinicalBatches?.length
      ? local.clinicalBatches
      : remote.clinicalBatches ?? local.clinicalBatches,
    internshipDepartments: local.internshipDepartments?.length
      ? local.internshipDepartments
      : remote.internshipDepartments ?? local.internshipDepartments,
    internshipBatches: local.internshipBatches?.length
      ? local.internshipBatches
      : remote.internshipBatches ?? local.internshipBatches,
  }

  for (const name of FIRESTORE_COLLECTIONS) {
    const localItems = (local as unknown as Record<string, unknown>)[name]
    const remoteItems = (remote as unknown as Record<string, unknown>)[name]
    const localArr = Array.isArray(localItems) ? (localItems as Entity[]) : []
    const remoteArr = Array.isArray(remoteItems) ? (remoteItems as Entity[]) : []

    if (remoteArr.length === 0) {
      if (localArr.length > 0) (merged as unknown as Record<string, unknown>)[name] = localArr
      continue
    }
    if (localArr.length === 0) {
      ;(merged as unknown as Record<string, unknown>)[name] = remoteArr
      continue
    }

    const byId = new Map<string, Entity>()
    for (const item of localArr) {
      if (item?.id) byId.set(item.id, item)
    }
    for (const item of remoteArr) {
      if (item?.id) byId.set(item.id, item)
    }
    ;(merged as unknown as Record<string, unknown>)[name] = Array.from(byId.values())
  }

  if (merged.storeItems?.length) merged.store = merged.storeItems
  else if (merged.store?.length) merged.storeItems = merged.store

  ensureMastersShape(merged)
  return merged
}

function loadData(): SeedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as SeedData
      ensureMastersShape(parsed)
      if (isDatasetEmpty(parsed) && !prefersEmptyDataset()) {
        const demo = createDemoDataset()
        markDirty()
        return demo
      }
      return persistDataset(parsed)
    }
  } catch {
    // ignore
  }
  if (prefersEmptyDataset()) {
    return createEmptyDataset()
  }
  const demo = createDemoDataset()
  markDirty()
  return demo
}

let cached: SeedData | null = null
type Listener = () => void
const listeners = new Set<Listener>()

/**
 * After in-place edits, shallow-copy every top-level array so `useData` /
 * `useMemo([students, …])` see new references and the UI refreshes.
 */
function refreshCollectionRefs(data: SeedData): SeedData {
  const out = { ...data }
  for (const key of Object.keys(out) as (keyof SeedData)[]) {
    const val = out[key]
    if (Array.isArray(val)) {
      ;(out as unknown as Record<string, unknown>)[key as string] = [...val]
    }
  }
  return out
}

// Tracks whether we've already kicked off the initial Firestore sync.
let firebaseSyncStarted = false
let initialHydration: Promise<void> | null = null

// Coalesce rapid writes into a single mirror cycle. Kept short so a
// refresh / logout right after a write still has time to flush.
const MIRROR_DEBOUNCE_MS = 250
let mirrorTimer: ReturnType<typeof setTimeout> | null = null
let mirrorInFlight: Promise<void> | null = null
let mirrorAgain = false

export function getData(): SeedData {
  if (!cached) {
    cached = loadData()
    // Align student.department / subjectAlloted with MBBS phase subjects for
    // each year (fixes legacy rows like 1st Year + Microbiology in local cache).
    if (cached.students?.length && repairStudentsPhaseDepartments(cached.students)) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cached))
      } catch {
        // ignore
      }
      markDirty()
    }
    const batchRepair = repairStudentBatchData(
      cached.students ?? [],
      cached.batches ?? [],
      cached.academicUnits ?? [],
      defaultAcademicBatches
    )
    if (batchRepair.changed) {
      cached.batches = batchRepair.batches
      cached.academicUnits = batchRepair.academicUnits
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cached))
      } catch {
        // ignore
      }
      markDirty()
    }
    ensureMastersShape(cached)
    // Lazily kick off Firestore hydration on first read.
    void hydrateFromFirebase()
  }
  return cached
}

export function setData(updater: (d: SeedData) => SeedData | void) {
  const data = getData()
  updater(data)
  cached = refreshCollectionRefs(data)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cached))
  } catch {
    // ignore
  }
  // Mark dirty BEFORE notifying so any read on a refresh/logout that
  // races with the mirror knows local has unsynced changes.
  markDirty()
  listeners.forEach((l) => l())
  scheduleMirror()
}

export function resetData() {
  try {
    localStorage.setItem(PREFER_EMPTY_KEY, '1')
  } catch {
    // ignore
  }
  localStorage.removeItem(STORAGE_KEY)
  cached = null
  listeners.forEach((l) => l())
  // Re-seed Firestore with an empty dataset in the background.
  if (isFirebaseConfigured) {
    const fresh = buildSeed()
    void replaceFirestoreCollections(fresh).catch((err) => {
      // eslint-disable-next-line no-console
      console.warn('[firestore] reset failed:', err)
    })
  }
}

/** Replace all local data with the full demo dataset (students, faculty, fees, etc.). */
export function loadDemoData() {
  try {
    localStorage.removeItem(PREFER_EMPTY_KEY)
  } catch {
    // ignore
  }
  cached = createDemoDataset()
  markDirty()
  listeners.forEach((l) => l())
  scheduleMirror()
  if (isFirebaseConfigured && cached) {
    void replaceFirestoreCollections(cached).catch((err) => {
      // eslint-disable-next-line no-console
      console.warn('[firestore] demo load failed:', err)
    })
  }
}

export function subscribe(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function useData<T>(selector: (d: SeedData) => T): T {
  const snapshot = useSyncExternalStore(subscribe, getData, getData)
  return selector(snapshot)
}

// --- Firebase integration -------------------------------------------------

async function hydrateFromFirebase() {
  if (firebaseSyncStarted) return
  firebaseSyncStarted = true
  if (!isFirebaseConfigured) return
  installUnloadHandler()
  initialHydration = doHydrate()
  await initialHydration
}

let unloadHandlerInstalled = false
function installUnloadHandler() {
  if (unloadHandlerInstalled) return
  if (typeof window === 'undefined') return
  unloadHandlerInstalled = true
  // On a refresh/logout, fire any pending debounced mirror
  // synchronously so the SDK's network request leaves the tab.
  const flush = () => {
    if (mirrorTimer) {
      clearTimeout(mirrorTimer)
      mirrorTimer = null
      void runMirror()
    }
  }
  window.addEventListener('beforeunload', flush)
  window.addEventListener('pagehide', flush)
}

async function doHydrate() {
  try {
    const local = cached ?? loadData()
    const dirtyOnBoot = isDirty()

    if (dirtyOnBoot) {
      // Local has writes the previous session never managed to push.
      // Send them first so the upcoming read doesn't clobber them.
      // (`syncFirestoreCollections` has an empty diff index here, so
      // nothing is deleted — only `set` ops fire.)
      try {
        await syncFirestoreCollections(local)
        clearDirty()
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn(
          '[firestore] flushing local changes failed; keeping local cache as source of truth:',
          err
        )
        return
      }
    }

    const remote = await loadFromFirestore()
    if (remote === null) {
      // Firestore is empty. Seed it with our local dataset.
      try {
        await seedFirestore(local)
        clearDirty()
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('[firestore] seeding failed:', err)
      }
      return
    }
    // Firestore has data. Merge without letting empty remote collections
    // wipe a populated local demo cache.
    const merged = mergeRemoteSeed(local, remote)
    if (merged.students?.length) {
      repairStudentsPhaseDepartments(merged.students)
    }
    const batchRepair = repairStudentBatchData(
      merged.students ?? [],
      merged.batches ?? [],
      merged.academicUnits ?? [],
      defaultAcademicBatches
    )
    if (batchRepair.changed) {
      merged.batches = batchRepair.batches
      merged.academicUnits = batchRepair.academicUnits
    }
    cached = refreshCollectionRefs(merged)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cached))
    } catch {
      // ignore
    }
    listeners.forEach((l) => l())
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[firestore] hydration failed:', err)
  }
}

// Resolves once the initial Firestore hydration has settled. Useful
// for pages that want to wait for cloud data before exporting, etc.
export function whenReady(): Promise<void> {
  return initialHydration ?? Promise.resolve()
}

// Forces any pending debounced mirror to run immediately and resolves
// when the write finishes. Call this before destructive client-side
// actions (e.g. logout flows that may navigate away).
export async function flushPendingWrites(): Promise<void> {
  if (!isFirebaseConfigured) return
  if (mirrorTimer) {
    clearTimeout(mirrorTimer)
    mirrorTimer = null
    void runMirror()
  }
  if (mirrorInFlight) {
    try {
      await mirrorInFlight
    } catch {
      // ignore
    }
  }
}

function scheduleMirror() {
  if (!isFirebaseConfigured) return
  if (mirrorTimer) clearTimeout(mirrorTimer)
  mirrorTimer = setTimeout(() => {
    mirrorTimer = null
    void runMirror()
  }, MIRROR_DEBOUNCE_MS)
}

async function runMirror() {
  if (mirrorInFlight) {
    // Another mirror is already running; mark that we should re-run
    // once it finishes so the latest snapshot lands.
    mirrorAgain = true
    return
  }
  // Wait for the initial hydration to finish before pushing edits,
  // otherwise we'd race with the boot-time read and could overwrite
  // remote data we haven't seen yet.
  if (initialHydration) {
    try {
      await initialHydration
    } catch {
      // ignore — hydration handles its own errors
    }
  }
  if (!cached) return
  const snapshot = cached
  let mirrorOk = false
  mirrorInFlight = syncFirestoreCollections(snapshot)
    .then(() => {
      mirrorOk = true
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.warn(
        '[firestore] mirror failed — local changes are still safe in localStorage and will retry on next change:',
        err
      )
    })
    .then(() => {
      mirrorInFlight = null
      if (mirrorOk) clearDirty()
      if (mirrorAgain) {
        mirrorAgain = false
        void runMirror()
      }
    })
}
