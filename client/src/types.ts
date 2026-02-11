export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  email: string;
  role: string;
  active: boolean;
}

export interface Tournament {
  id: string;
  name: string;
  description: string | null;
  discipline: string;
  status: string;
  date: string;
  location: string;
  maxParticipants: number;
  seriesCount: number;
  shotsPerSeries: number;
}

export interface Participant {
  id: string;
  tournamentId: string;
  userId: string;
  registeredAt: string;
}

export interface Result {
  id: string;
  tournamentId: string;
  userId: string;
  participantId: string;
  series: number;
  shots: string;
  totalScore: number;
  average: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, "password">;
  token: string;
}
