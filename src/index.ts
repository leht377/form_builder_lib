import './index.css'

// 1. Componentes Principales
export { default as FormEditor } from './form-builder/form-editor'
export { default as RenderForm } from './form-builder/render-form'
export { default as DynamicForm } from './form-builder/dynamic-form'

// 2. Utilidades de Esquema y Respuestas
export {
  formBuilderSchema,
  extractInitialValues,
  mapDynamicFormAnswerToFormAnswer
} from './form-builder/utils/dynamic-form-utils'
export { useDynamicFormSubmit } from './form-builder/hooks/use-dynamic-form-submit'

// 3. Providers y Configuración
export * from './form-builder/providers'
export {
  configureFormBuilder,
  getFormBuilderConfig,
  useFormBuilderConfig,
  type FormBuilderConfig,
  type FormBuilderConfigProviderProps
} from './form-builder/config/form-builder-config'

// 4. Tipos Esenciales
export type {
  Form,
  FormSection,
  FormQuestion,
  FormQuestionTypeInput,
  FormResponse,
  FormResponseAnswer,
  NormalizedFile
} from './form-builder/types/form-builder.types'
export type {
  FormDynamicSchema,
  FormDynamicSection,
  InputFieldDefinition,
  InputFieldDefinitionConfig,
  SpecialFormConfig
} from './form-builder/types/dynamic-form.types'
export type { OptionType, InputType } from './components/ui/form-field-input'

// 5. Versión de la Librería
export { LIB_VERSION } from './utils/version'
