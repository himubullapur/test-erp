import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { SeedData } from '@/data/seed'
import { getData, setData, subscribe } from '@/data/store'

/** Full store snapshot; re-renders whenever any collection changes. */
export function useAppStore(): SeedData {
  return useSyncExternalStore(subscribe, getData, getData)
}

/** Subscribe to a slice of the store (same as `@/data/store` `useData`). */
export function useAppData<T>(selector: (d: SeedData) => T): T {
  const snapshot = useAppStore()
  return selector(snapshot)
}

/**
 * Returns a stable `mutate` function. Call after forms / POST-style saves so
 * lists and dashboards pick up changes immediately.
 */
export function useDataMutation() {
  return useCallback((updater: (d: SeedData) => SeedData | void) => {
    setData(updater)
  }, [])
}

/** Derived values that stay in sync after `setData` (e.g. filtered lists). */
export function useDerivedData<T>(
  compute: (d: SeedData) => T,
  extraDeps: readonly unknown[] = []
): T {
  const data = useAppStore()
  return useMemo(() => compute(data), [data, ...extraDeps])
}
