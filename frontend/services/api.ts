// frontend/services/api.ts
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_URL}/api/`,
});

export const updateMatchResult = async (
  matchId: number, 
  score1: number | null, 
  score2: number | null,
  penalties1?: number | null,
  penalties2?: number | null
) => {
  // A regra de negócio: a partida só é considerada finalizada (played=True) 
  // se o usuário tiver preenchido o placar de AMBAS as seleções.
  const isPlayed = score1 !== null && score2 !== null;

  try {
    const response = await api.patch(`matches/${matchId}/`, {
      score1: score1,
      score2: score2,
      penalties_score1: penalties1 ?? null,
      penalties_score2: penalties2 ?? null,
      played: isPlayed
    });
    return response.data;
  } catch (error) {
    console.error("Erro ao atualizar a partida:", error);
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
    console.error("Erro ao atualizar partidas em lote:", error);
    throw error;
  }
};

export const generateKnockout = async () => {
  try {
    const response = await api.post('generate-knockout/');
    return response.data;
  } catch (error) {
    console.error("Erro ao gerar chaveamento:", error);
    throw error;
  }
};

export const simulateKnockout = async () => {
  try {
    const response = await api.post('simulate-knockout/');
    return response.data;
  } catch (error) {
    console.error("Erro ao simular chaveamento:", error);
    throw error;
  }
};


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
    console.error("Erro ao buscar panorama tático:", error);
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