declare const __SDI_FORM_BUILDER_VERSION__: string | undefined

export const LIB_VERSION: string =
  typeof __SDI_FORM_BUILDER_VERSION__ !== 'undefined' ? __SDI_FORM_BUILDER_VERSION__ : '1.2.0'
