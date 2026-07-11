import { IsString, MinLength, MaxLength, IsOptional, IsEnum } from 'class-validator';
import { WorkspaceRole } from '../common/enums';

export class CreateWorkspaceDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;
}

export class UpdateWorkspaceDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;
}

export class AddMemberDto {
  @IsString()
  email: string;

  @IsOptional()
  @IsEnum(WorkspaceRole)
  role?: WorkspaceRole;
}

export class UpdateMemberDto {
  @IsEnum(WorkspaceRole)
  role: WorkspaceRole;
}
