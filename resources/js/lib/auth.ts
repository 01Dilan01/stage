import { getToken } from './api';

export function hasRole(role: string): boolean {
  const token = getToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const userRoles = payload.roles || [];
    return userRoles.includes(role);
  } catch (e) {
    console.error('Erreur lors de la vérification du rôle:', e);
    return false;
  }
}

export function hasAnyRole(roles: string[]): boolean {
  const token = getToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const userRoles = payload.roles || [];
    return roles.some(role => userRoles.includes(role));
  } catch (e) {
    console.error('Erreur lors de la vérification des rôles:', e);
    return false;
  }
}
