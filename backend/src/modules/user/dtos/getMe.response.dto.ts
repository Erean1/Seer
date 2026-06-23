export class GetMeResponseDto {
  email!: string;
  username!: string;
  isVerified!: boolean;
  avatarUrl!: string;
  role!: string | null;
  createdAt!: Date;
}
