export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
}

export interface JwtAccessPayload {
  sub: string;
  email: string;
  name: string;
}

export interface JwtRefreshPayload {
  sub: string;
  jti: string;
}
