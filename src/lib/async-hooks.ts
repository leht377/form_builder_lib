import { useCallback, useEffect, useRef, useState } from 'react'

export interface RefetchResult<TData, TError> {
  data?: TData
  error?: TError
}

interface UseSimpleQueryOptions<TData, TError> {
  queryFn: () => Promise<TData>
  enabled?: boolean
  deps?: unknown[]
  onSuccess?: (data: TData) => void
  onError?: (error: TError) => void
}

interface UseSimpleMutationOptions<TData, TVariables> {
  mutationFn: (variables: TVariables) => Promise<TData>
}

export interface MutationCallbacks<TData, TError> {
  onSuccess?: (data: TData) => void
  onError?: (error: TError) => void
}

export const useSimpleQuery = <TData, TError = Error>({
  queryFn,
  enabled = true,
  deps = [],
  onSuccess,
  onError
}: UseSimpleQueryOptions<TData, TError>) => {
  const depsKey = JSON.stringify(deps)
  const [data, setData] = useState<TData | undefined>(undefined)
  const [error, setError] = useState<TError | null>(null)
  const [settledKey, setSettledKey] = useState<string | null>(null)
  const [isRefetching, setIsRefetching] = useState(false)

  const queryFnRef = useRef(queryFn)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const activeQueryIdRef = useRef(0)

  useEffect(() => {
    queryFnRef.current = queryFn
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
  }, [queryFn, onSuccess, onError])

  const executeQuery = useCallback(
    async (targetKey: string, manual: boolean): Promise<RefetchResult<TData, TError>> => {
      const queryId = ++activeQueryIdRef.current
      if (manual) {
        setIsRefetching(true)
        setError(null)
      }

      try {
        const nextData = await queryFnRef.current()
        if (queryId === activeQueryIdRef.current) {
          setData(nextData)
          setError(null)
          setSettledKey(targetKey)
          setIsRefetching(false)
          onSuccessRef.current?.(nextData)
        }
        return { data: nextData }
      } catch (err) {
        const normalizedError = err as TError
        if (queryId === activeQueryIdRef.current) {
          setError(normalizedError)
          setSettledKey(targetKey)
          setIsRefetching(false)
          onErrorRef.current?.(normalizedError)
        }
        return { error: normalizedError }
      }
    },
    []
  )

  const refetch = useCallback(
    () => executeQuery(depsKey, true),
    [executeQuery, depsKey]
  )

  useEffect(() => {
    if (!enabled) {
      return
    }

    let cancelled = false
    const queryId = ++activeQueryIdRef.current

    void (async () => {
      try {
        const nextData = await queryFnRef.current()
        if (!cancelled && queryId === activeQueryIdRef.current) {
          setData(nextData)
          setError(null)
          setSettledKey(depsKey)
          onSuccessRef.current?.(nextData)
        }
      } catch (err) {
        const normalizedError = err as TError
        if (!cancelled && queryId === activeQueryIdRef.current) {
          setError(normalizedError)
          setSettledKey(depsKey)
          onErrorRef.current?.(normalizedError)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [enabled, depsKey])

  const isLoading = enabled && (isRefetching || settledKey !== depsKey)

  return {
    data,
    error,
    isLoading,
    refetch
  }
}

export const useSimpleMutation = <TData, TVariables, TError = Error>({
  mutationFn
}: UseSimpleMutationOptions<TData, TVariables>) => {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<TError | null>(null)

  const mutateAsync = useCallback(
    async (
      variables: TVariables,
      callbacks?: MutationCallbacks<TData, TError>
    ): Promise<TData> => {
      setIsPending(true)
      setError(null)

      try {
        const response = await mutationFn(variables)
        callbacks?.onSuccess?.(response)
        return response
      } catch (err) {
        const normalizedError = err as TError
        setError(normalizedError)
        callbacks?.onError?.(normalizedError)
        throw normalizedError
      } finally {
        setIsPending(false)
      }
    },
    [mutationFn]
  )

  const mutate = useCallback(
    (variables: TVariables, callbacks?: MutationCallbacks<TData, TError>) => {
      void mutateAsync(variables, callbacks).catch(() => {
        // Error is exposed via state and callback.
      })
    },
    [mutateAsync]
  )

  return {
    mutate,
    mutateAsync,
    isPending,
    error
  }
}
