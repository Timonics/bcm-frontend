export interface LoginCredentials {
  email: string;
  password: string;
  role: string;
}

export interface OtpVerificationCredentials {
  email: string;
  otpCode: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    roles: string[];
  };
}
