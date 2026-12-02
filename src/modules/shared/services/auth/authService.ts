import { ERROR_MESSAGES } from 'modules/shared/constants/errorMessages';
import supabase from 'modules/shared/services/supabase/supabaseClient';
import type { AdminSession, Credentials } from 'modules/shared/types/session.types';

/**
 * Convierte el usuario autenticado en una sesion de administracion. Una cuenta
 * de Supabase Auth sin fila en `barbers` no puede administrar nada: la columna
 * `auth_user_id` es la que vincula ambos mundos.
 */
const buildSession = async (userId: string, email: string): Promise<AdminSession> => {
  const { data, error } = await supabase
    .from('barbers')
    .select('id, full_name, nickname, role')
    .eq('auth_user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error(ERROR_MESSAGES.NOT_A_BARBER);

  return {
    userId,
    email,
    barberId: data.id,
    barberName: data.nickname ?? data.full_name,
    isOwner: data.role === 'owner',
  };
};

export const signIn = async ({ email, password }: Credentials): Promise<AdminSession> => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) throw error;
  if (!data.user) throw new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);

  return buildSession(data.user.id, data.user.email ?? email);
};

/** Recupera la sesion guardada al recargar la pagina. */
export const restoreSession = async (): Promise<AdminSession | null> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;
  const user = data.session?.user;
  if (!user) return null;

  return buildSession(user.id, user.email ?? '');
};

export const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
