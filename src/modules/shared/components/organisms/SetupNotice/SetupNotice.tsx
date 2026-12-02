import { Logo } from 'modules/shared/components/atoms';

import './SetupNotice.scss';

/**
 * Pantalla que sustituye a la app cuando faltan las credenciales de Supabase.
 * Es preferible a una pantalla en blanco con un error en consola.
 */
const SetupNotice = () => (
  <div className="bj-setup">
    <Logo size="lg" />

    <h1 className="bj-setup__title">Falta conectar la base de datos</h1>

    <p className="bj-setup__text">
      Crea el archivo <code>.env.local</code> en la raíz del proyecto con las credenciales del
      proyecto de Supabase:
    </p>

    <pre className="bj-setup__code">
      {'VITE_SUPABASE_URL=https://xxxxx.supabase.co\nVITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...'}
    </pre>

    <p className="bj-setup__text">
      La URL está en <strong>Settings → Data API</strong> y la llave en{' '}
      <strong>Settings → API Keys → Publishable key</strong>. Luego reinicia{' '}
      <code>npm run dev</code>.
    </p>
  </div>
);

export default SetupNotice;
