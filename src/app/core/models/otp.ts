export interface OTP {
  _id?: string;
  userId: string;
  otp: string;
  expiresAt: Date;
  createdAt?: Date;
}

export interface OTPVerifyRequest {
  email: string;
  otp: string;
}

export interface OTPGenerateRequest {
  email: string;
}

export interface PasswordResetRequest {
  email: string;
  otp: string;
  newPassword: string;
}