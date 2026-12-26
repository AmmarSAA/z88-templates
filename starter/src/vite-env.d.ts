/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the z88 API. Leave unset: the site uses https://api.z88.tech. */
  readonly VITE_API_URL?: string;
  /** Set to 1 for demo builds: forms pretend to send. */
  readonly VITE_DEMO?: string;
}
