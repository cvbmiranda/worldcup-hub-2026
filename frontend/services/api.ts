import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const ACCESS_TOKEN_KEY = 'wc_access_token';
export const REFRESH_TOKEN_KEY = 'wc_refresh_token';

export const getStoredAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getStoredRefreshToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setStoredTokens = (access: string, refresh: string) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
};

export const clearStoredTokens = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

export const api = axios.create({
  baseURL: `${API_URL}/api/`,
});

// Request interceptor: injeta Bearer token automaticamente quando existir
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: tenta renovar access token no 401 sem loop infinito
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url || '';

    const isAuthEndpoint =
      requestUrl.includes('auth/login') ||
      requestUrl.includes('auth/register') ||
      requestUrl.includes('auth/refresh');

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      const refreshToken = getStoredRefreshToken();
      if (!refreshToken) {
        clearStoredTokens();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth:logout'));
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (newToken: string) => {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post<{ access: string }>(
          `${API_URL}/api/auth/refresh/`,
          { refresh: refreshToken }
        );
        const newAccess = res.data.access;
        if (typeof window !== 'undefined') {
          localStorage.setItem(ACCESS_TOKEN_KEY, newAccess);
        }
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        processQueue(null, newAccess);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearStoredTokens();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth:logout'));
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ========================
// AUTH TYPES & SERVICES
// ========================
export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: AuthUser;
}

export const registerUser = async (payload: {
  username: string;
  email: string;
  password: string;
}): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('auth/register/', payload);
  return response.data;
};

export const loginUser = async (payload: {
  username?: string;
  email?: string;
  password: string;
}): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('auth/login/', payload);
  return response.data;
};

export const getMe = async (): Promise<AuthUser> => {
  const response = await api.get<AuthUser>('auth/me/');
  return response.data;
};

// ========================
// SIMULATIONS TYPES & SERVICES
// ========================
export interface SavedSimulation {
  id: number;
  share_code: string;
  owner_username: string;
  title: string;
  champion_name: string;
  runner_up_name: string;
  payload: {
    matches?: Array<{
      id: number;
      stage?: string;
      group?: number | null;
      round_number?: number | null;
      score1: number | null;
      score2: number | null;
      penalties_score1?: number | null;
      penalties_score2?: number | null;
      played?: boolean;
      team1?: { id: number; name: string; flag_url?: string } | null;
      team2?: { id: number; name: string; flag_url?: string } | null;
    }>;
    [key: string]: unknown;
  };
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export const listSimulations = async (): Promise<SavedSimulation[]> => {
  const response = await api.get<SavedSimulation[]>('simulations/');
  return response.data;
};

export const createSimulation = async (data: {
  title: string;
  is_public: boolean;
  champion_name?: string;
  runner_up_name?: string;
  payload?: Record<string, unknown>;
}): Promise<SavedSimulation> => {
  const response = await api.post<SavedSimulation>('simulations/', data);
  return response.data;
};

export const getSimulationByCode = async (
  shareCode: string
): Promise<SavedSimulation> => {
  const response = await api.get<SavedSimulation>(`simulations/${shareCode}/`);
  return response.data;
};

export const deleteSimulation = async (shareCode: string): Promise<void> => {
  await api.delete(`simulations/${shareCode}/`);
};

// ========================
// MATCHES & KNOCKOUT SERVICES
// ========================
export const updateMatchResult = async (
  matchId: number,
  score1: number | null,
  score2: number | null,
  penalties1?: number | null,
  penalties2?: number | null
) => {
  const isPlayed = score1 !== null && score2 !== null;

  try {
    const response = await api.patch(`matches/${matchId}/`, {
      score1: score1,
      score2: score2,
      penalties_score1: penalties1 ?? null,
      penalties_score2: penalties2 ?? null,
      played: isPlayed,
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao atualizar a partida:', error);
    throw error;
  }
};

export interface BulkMatchUpdateItem {
  id: number;
  score1: number | null;
  score2: number | null;
  penalties_score1?: number | null;
  penalties_score2?: number | null;
}

export const bulkUpdateMatches = async (matches: BulkMatchUpdateItem[]) => {
  try {
    const response = await api.patch('matches/bulk-update/', { matches });
    return response.data;
  } catch (error) {
    console.error('Erro ao atualizar partidas em lote:', error);
    throw error;
  }
};

export const generateKnockout = async () => {
  try {
    const response = await api.post('generate-knockout/');
    return response.data;
  } catch (error) {
    console.error('Erro ao gerar chaveamento:', error);
    throw error;
  }
};

export const simulateKnockout = async () => {
  try {
    const response = await api.post('simulate-knockout/');
    return response.data;
  } catch (error) {
    console.error('Erro ao simular chaveamento:', error);
    throw error;
  }
};

// ========================
// TACTICAL HUB & TEAMS
// ========================
export interface Player {
  id: number;
  name: string;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  position_display: string;
  number: number | null;
  club: string;
  age: number | null;
  is_captain: boolean;
  is_key_player: boolean;
  photo_url?: string | null;
  injury_status: 'FIT' | 'DOUBT' | 'INJURED' | 'SUSPENDED';
  injury_status_display: string;
  injury_notes: string;
}

export interface TeamIntel {
  id: number;
  coach: string;
  formation: string;
  fifa_ranking: number;
  recent_form: string;
  tactical_style: string;
  strengths: string[];
  weaknesses: string[];
  key_injuries_summary: string;
  media_sentiment: string;
  media_sources: string[];
  press_summary: string;
  ai_analysis: string;
  last_updated: string;
}

export interface TeamDetail {
  id: number;
  name: string;
  strength: number;
  flag_url: string;
  group: number;
  group_name: string;
  intel: TeamIntel | null;
  players: Player[];
}

export const getTacticalHub = async (): Promise<TeamDetail[]> => {
  try {
    const response = await api.get('tactical-hub/');
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar panorama tático:', error);
    throw error;
  }
};

export const getTeamDetail = async (teamId: number): Promise<TeamDetail> => {
  try {
    const response = await api.get(`teams/${teamId}/`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar detalhes da seleção ${teamId}:`, error);
    throw error;
  }
};

export const refreshTeamIntel = async (teamId: number): Promise<TeamDetail> => {
  try {
    const response = await api.post(`teams/${teamId}/generate-intel/`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao regenerar inteligência da seleção ${teamId}:`, error);
    throw error;
  }
};
