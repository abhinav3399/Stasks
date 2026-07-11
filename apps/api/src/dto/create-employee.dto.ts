import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

export class CreateEmployeeDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @IsString()
  workspaceId: string;

  @IsString()
  @IsOptional()
  role?: string;
}
