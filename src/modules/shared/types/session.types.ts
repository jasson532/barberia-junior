/**
 * Identidad del barbero que administra. Es estado transversal: lo consultan la
 * agenda, los horarios, las metricas y la gestion de barberos, asi que vive en
 * `shared` y no en un modulo de dominio.
 */
export interface AdminSession {
  userId: string;
  email: string;
  barberId: string;
  barberName: string;
  /** El dueño ve y administra la agenda de todos los barberos. */
  isOwner: boolean;
}

export type AuthStatus = 'idle' | 'checking' | 'authenticated' | 'unauthenticated';

export interface Credentials {
  email: string;
  password: string;
}
