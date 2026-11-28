import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsEnum, MaxLength } from 'class-validator';
import { Priority, TicketType } from '@prisma/client';
export class ReportQueryDto {
  @ApiProperty() @IsDateString() from!: string;
  @ApiProperty() @IsDateString() to!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) serviceId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) teamId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) departmentId?: string;
  @ApiPropertyOptional({ enum: Priority }) @IsOptional() @IsEnum(Priority) priority?: Priority;
  @ApiPropertyOptional({ enum: TicketType }) @IsOptional() @IsEnum(TicketType) type?: TicketType;
}
export class ReportGroupDto {
  @ApiProperty() name!: string;
  @ApiProperty() count!: number;
}
export class ReportDto {
  @ApiProperty() asOf!: string;
  @ApiProperty() created!: number;
  @ApiProperty() incidents!: number;
  @ApiProperty() requests!: number;
  @ApiProperty() completed!: number;
  @ApiProperty() backlog!: number;
  @ApiProperty({ type: Number, nullable: true }) averageResponseMinutes!: number | null;
  @ApiProperty() responded!: number;
  @ApiProperty() unansweredCreated!: number;
  @ApiProperty({ type: Number, nullable: true }) averageResolutionMinutes!: number | null;
  @ApiProperty({ type: Number, nullable: true }) averageCalendarMinutes!: number | null;
  @ApiProperty() slaMet!: number;
  @ApiProperty({ type: Number, nullable: true }) slaMetPercent!: number | null;
  @ApiProperty() ratings!: number;
  @ApiProperty({ type: Number, nullable: true }) averageRating!: number | null;
  @ApiProperty({ type: Number, nullable: true }) csatPercent!: number | null;
  @ApiProperty({ type: Number, nullable: true }) ratingCoveragePercent!: number | null;
  @ApiProperty() reopened!: number;
  @ApiProperty() reopenEligible!: number;
  @ApiProperty({ type: Number, nullable: true }) reopenPercent!: number | null;
  @ApiProperty({ type: [ReportGroupDto] }) services!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) teams!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) departments!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) priorities!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) trend!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) causes!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) workload!: ReportGroupDto[];
  @ApiProperty({ type: [ReportGroupDto] }) backlogAge!: ReportGroupDto[];
}
export class ReportOptionDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}
export class ReportOptionsDto {
  @ApiProperty({ type: [ReportOptionDto] }) teams!: ReportOptionDto[];
  @ApiProperty({ type: [ReportOptionDto] }) departments!: ReportOptionDto[];
  @ApiProperty({ type: [ReportOptionDto] }) services!: ReportOptionDto[];
}
