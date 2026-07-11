import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { GatewayModule } from './gateway/gateway.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorkspacesModule } from './workspaces/workspaces.module';
import { SpacesModule } from './spaces/spaces.module';
import { ListsModule } from './lists/lists.module';
import { TasksModule } from './tasks/tasks.module';
import { TagsModule } from './tags/tags.module';
import { CommentsModule } from './comments/comments.module';
import { CustomFieldsModule } from './custom-fields/custom-fields.module';
import { TimeTrackingModule } from './time-tracking/time-tracking.module';
import { EodModule } from './eod/eod.module';
import { AttendanceModule } from './attendance/attendance.module';
import { TicketsModule } from './tickets/tickets.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { VerificationModule } from './verification/verification.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    PrismaModule,
    GatewayModule,
    AuthModule,
    UsersModule,
    WorkspacesModule,
    SpacesModule,
    ListsModule,
    TasksModule,
    TagsModule,
    CommentsModule,
    CustomFieldsModule,
    TimeTrackingModule,
    EodModule,
    AttendanceModule,
    TicketsModule,
    LeaderboardModule,
    VerificationModule,
    NotificationsModule,
  ],
})
export class AppModule {}
