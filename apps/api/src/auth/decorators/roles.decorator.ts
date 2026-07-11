import { SetMetadata } from '@nestjs/common';
import { WorkspaceRole } from '../../common/enums';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: WorkspaceRole[]) => SetMetadata(ROLES_KEY, roles);
