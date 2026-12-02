import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

import appConfig from 'modules/shared/services/config/appConfig';
import logger from 'modules/shared/services/logger/logger';
import type { Database } from 'modules/shared/types/supabase.types';

/**
 * Cliente de Supabase. Singleton de modulo: una sola instancia y una sola
 * sesion compartida por toda la app.
 *
 * Si faltan las credenciales se construye con valores de relleno para que el
 * import no reviente; `appConfig.isSupabaseConfigured` deja que la UI muestre
 * la pantalla de configuracion antes de intentar cualquier consulta.
 */
const PLACEHOLDER_URL = 'http://localhost:54321';
const PLACEHOLDER_KEY = 'anon-key-no-configurada';

const createSupabaseClient = (): SupabaseClient<Database> => {
  if (!appConfig.isSupabaseConfigured) {
    logger.error(
      'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Copia .env.example a .env.local y completa los valores.',
    );
  }

  return createClient<Database>(
    appConfig.isSupabaseConfigured ? appConfig.supabaseUrl : PLACEHOLDER_URL,
    appConfig.isSupabaseConfigured ? appConfig.supabaseAnonKey : PLACEHOLDER_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // La app no usa flujos OAuth por URL; el parametro ?t= de WhatsApp es propio.
        detectSessionInUrl: false,
        storageKey: 'bj-auth',
      },
      global: {
        headers: { 'x-application-name': 'barberia-junior' },
      },
    },
  );
};

const supabase = createSupabaseClient();

export default supabase;
