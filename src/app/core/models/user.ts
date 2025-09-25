import { Role } from './role.enum';

export interface User {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  refreshTokens?: RefreshToken[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RefreshToken {
  tokenHash: string;
  createdAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: Role;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UserUpdateRequest {
  firstName?: string;
  lastName?: string;
  role?: Role;
}