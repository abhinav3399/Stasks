import { IsOptional, IsDateString } from 'class-validator';

export class GetTimeEntriesQueryDto {
  @IsOptional()
  @IsDateString()
  date?: string;
}
