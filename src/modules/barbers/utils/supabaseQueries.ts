import type { ManagedBarber } from 'modules/barbers/types/barbers.types';

/**
 * Consulta lista para pegar en el SQL Editor de Supabase y dar acceso al panel
 * a un barbero.
 *
 * Crear cuentas exige la clave `service_role`, que no puede viajar al
 * navegador, así que ese paso se hace en Supabase. Lo que sí se puede evitar es
 * obligar al dueño a abrir el código para recordar la consulta: se genera aquí
 * con los ids reales del negocio.
 */
export const buildLinkAccountQuery = (barbers: readonly ManagedBarber[]): string => {
  const roster = barbers
    .map((barber) => {
      const name = barber.nickname ?? barber.fullName;
      const access = barber.hasPanelAccess ? 'ya tiene acceso' : 'SIN acceso';
      return `--   ${barber.id}  ${name} (${access})`;
    })
    .join('\n');

  return `-- JUNIOR Barber Club · dar acceso al panel a un barbero
--
-- PASO 1 en Supabase: Authentication > Users > Add user
--   Crea la cuenta con correo y contraseña, marcando el correo como confirmado.
--
-- PASO 2: reemplaza el correo y el id de abajo, y ejecuta esta consulta.
--
-- Barberos de este negocio:
${roster}

update public.barbers
   set auth_user_id = (
     select id from auth.users where email = 'correo@ejemplo.com'
   )
 where id = 'pega-aqui-el-id-del-barbero';

-- Para comprobar que quedó vinculado:
select b.full_name, b.role, u.email
  from public.barbers b
  left join auth.users u on u.id = b.auth_user_id
 order by b.display_order;

-- Para quitarle el acceso sin borrar al barbero:
-- update public.barbers set auth_user_id = null
--  where id = 'pega-aqui-el-id-del-barbero';
`;
};
