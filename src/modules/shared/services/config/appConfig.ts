/**
 * Configuracion de la aplicacion. Singleton a nivel de modulo: las variables de
 * entorno se leen una sola vez al importar.
 */
interface AppConfig {
  readonly supabaseUrl: string;
  readonly supabaseAnonKey: string;
  /** false cuando faltan las credenciales; la app muestra una pantalla de setup. */
  readonly isSupabaseConfigured: boolean;
  readonly timezone: string;
  readonly locale: string;
  readonly currency: string;
  readonly logLevel: 'debug' | 'info' | 'warn' | 'error';
  readonly isProduction: boolean;
}

const createAppConfig = (): AppConfig => {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();

  // Supabase renombro las llaves: la `publishable key` (sb_publishable_...)
  // sustituye a la antigua `anon key` (un JWT). El cliente acepta las dos, asi
  // que aqui se admiten ambos nombres de variable y gana la nueva.
  const supabaseAnonKey = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    import.meta.env.VITE_SUPABASE_ANON_KEY ??
    ''
  ).trim();

  return {
    supabaseUrl,
    supabaseAnonKey,
    isSupabaseConfigured: supabaseUrl.length > 0 && supabaseAnonKey.length > 0,
    timezone: 'America/Bogota',
    locale: 'es-CO',
    currency: 'COP',
    logLevel: import.meta.env.PROD ? 'warn' : 'debug',
    isProduction: import.meta.env.PROD,
  };
};

const appConfig = createAppConfig();

export default appConfig;
