/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly RAILRIP_CLERK_PUBLISHABLE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
