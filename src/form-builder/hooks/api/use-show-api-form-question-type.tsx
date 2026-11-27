'use client'

import { AxiosError } from 'axios'
import { useSimpleQuery } from '../../../lib/async-hooks'
import type { ResponseError } from '../../../types/response.types'
import { showQuestionTypeService } from '../../services/form-builder.services'
import type { FormQuestionType } from '../../types/form-builder.types'

export function useShowApiQuestionType(id: string) {
  const { data, isLoading, error, refetch } = useSimpleQuery<
    FormQuestionType,
    AxiosError<ResponseError>
  >({
    queryFn: async () => {
      const response = await showQuestionTypeService(id)
      return response.data.data
    },
    enabled: Boolean(id),
    deps: [id]
  })

  return {
    data: data ?? null,
    loading: isLoading,
    error,
    refetch
  }
}
