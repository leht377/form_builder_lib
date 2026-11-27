import { createContext, useContext, useLayoutEffect, useMemo, type PropsWithChildren } from 'react'

export interface FormBuilderConfig {
  apiBaseUrl: string
  userId: string
  token?: string
  authToken?: string
}

const DEFAULT_CONFIG: FormBuilderConfig = {
  apiBaseUrl: '',
  userId: '',
  token: '',
  authToken: ''
}

let runtimeConfig: FormBuilderConfig = DEFAULT_CONFIG

const FormBuilderConfigContext = createContext<FormBuilderConfig>(DEFAULT_CONFIG)

export const configureFormBuilder = (config: Partial<FormBuilderConfig>) => {
  runtimeConfig = {
    ...runtimeConfig,
    ...config
  }
}

export const getFormBuilderConfig = () => runtimeConfig

export interface FormBuilderConfigProviderProps extends PropsWithChildren {
  config: Partial<FormBuilderConfig>
}

export const FormBuilderConfigProvider = ({
  config,
  children
}: FormBuilderConfigProviderProps) => {
  const { apiBaseUrl, userId, token, authToken } = config

  const mergedConfig = useMemo<FormBuilderConfig>(
    () => ({
      apiBaseUrl: apiBaseUrl ?? runtimeConfig.apiBaseUrl,
      userId: userId ?? runtimeConfig.userId,
      token: token ?? runtimeConfig.token,
      authToken: authToken ?? runtimeConfig.authToken
    }),
    [apiBaseUrl, userId, token, authToken]
  )

  useLayoutEffect(() => {
    configureFormBuilder(mergedConfig)
  }, [mergedConfig])

  return (
    <FormBuilderConfigContext.Provider value={mergedConfig}>
      {children}
    </FormBuilderConfigContext.Provider>
  )
}

export const useFormBuilderConfig = () => {
  return useContext(FormBuilderConfigContext)
}
