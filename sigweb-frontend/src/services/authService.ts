import apiClient from './apiClient';
import { User, LoginRequest, AuthResponse } from '@types/auth';

export const authService = {
  /**
   * Connexion utilisateur
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post('/auth/login', credentials);
      const data = response.data;
      
      if (data.success) {
        localStorage.setItem('sigweb_token', data.token);
        localStorage.setItem('sigweb_user', JSON.stringify({
          id: data.id,
          username: data.username,
          email: data.email,
          full_name: data.full_name,
          role: data.role,
        }));
      }
      
      return data;
    } catch (error: any) {
      console.error('Erreur de connexion:', error);
      throw {
        success: false,
        error: error.response?.data?.error || 'Erreur de connexion au serveur',
        code: error.response?.data?.code || 'CONNECTION_ERROR',
      };
    }
  },

  /**
   * Déconnexion utilisateur
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      localStorage.removeItem('sigweb_token');
      localStorage.removeItem('sigweb_user');
    }
  },

  /**
   * Récupérer l'utilisateur actuel
   */
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('sigweb_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('sigweb_token');
  },
};
