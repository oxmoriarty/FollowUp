/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FLAGSMITH_ENVIRONMENT_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
