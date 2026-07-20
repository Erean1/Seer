export class LoginResponseDto {
  accessToken!: string;
  refreshToken!: string;
  user!: {
    username: string;
    email: string;
    avatarUrl: string;
    role: string;
  };
}
