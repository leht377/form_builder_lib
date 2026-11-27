import { getFormBuilderConfig } from '@/form-builder/config/form-builder-config'

export const API_URL = (service: string, version: string) => {
  const config = getFormBuilderConfig()
  const normalizedBaseUrl = (config.apiBaseUrl || '').replace(/\/+$/, '')

  return `${normalizedBaseUrl}/${service}/api/${version}`
}
