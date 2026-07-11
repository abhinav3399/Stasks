import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async clockIn(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.prisma.attendance.findFirst({
      where: { userId, date: today },
    });

    if (existing) {
      return { message: 'Already clocked in today', record: existing };
    }

    const record = await this.prisma.attendance.create({
      data: {
        userId,
        date: today,
        clockIn: new Date(),
        status: 'PRESENT',
      },
    });

    return { message: 'Clocked in successfully', record };
  }

  async clockOut(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await this.prisma.attendance.findFirst({
      where: { userId, date: today, clockOut: null },
    });

    if (!record) {
      return { message: 'No active clock-in found' };
    }

    const clockOut = new Date();
    const totalHours = (clockOut.getTime() - record.clockIn.getTime()) / 3600000;

    const updated = await this.prisma.attendance.update({
      where: { id: record.id },
      data: { clockOut, totalHours: Math.round(totalHours * 100) / 100 },
    });

    return { message: 'Clocked out successfully', record: updated };
  }

  async getUserAttendance(userId: string, date: string) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const records = await this.prisma.attendance.findMany({
      where: {
        userId,
        date: { gte: start, lt: end },
      },
      orderBy: { date: 'desc' },
    });

    return records;
  }
}
