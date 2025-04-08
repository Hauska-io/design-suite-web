export interface RegisterData {
  first_name: string;
  middle_name?: string;
  last_name: string;
  suffix?: string | null;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  data: {
    token: string;
  };
  status: string;
  message: string;
}

export interface UserProfile {
  first_name: string;
  middle_name?: string;
  last_name: string;
  suffix?: string | null;
  email: string;
}
