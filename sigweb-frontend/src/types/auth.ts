// Types d'authentification
export interface User {
  id: number;
  username: string;
  email?: string;
  full_name?: string;
  role: 'Admin' | 'Opérateur' | 'Visualiseur';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  id?: number;
  username?: string;
  email?: string;
  full_name?: string;
  role?: string;
  token?: string;
  error?: string;
  code?: string;
}
