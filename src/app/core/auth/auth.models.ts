export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface AuthUser {
  id: string | number;
  username: string;
  roles?: string[];
  name?: string;
}
