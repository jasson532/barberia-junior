// El modulo auth solo aporta interfaz: la sesion vive en shared porque la
// consultan todos los modulos del panel.
export { default as ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute';
export { authRoutes } from './routes';
