import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Max,
  MaxLength,
  Min,
  IsDateString,
  IsIn,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { Priority, TicketStatus, TicketType } from '@prisma/client';
import { SlaClockDto } from '../../sla/dto/sla.dto';
export class CreateTicketDto {
  @ApiProperty() @IsUUID() requestId!: string;
  @ApiProperty()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(5, 180)
  title!: string;
  @ApiProperty()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(10, 10000)
  description!: string;
  @ApiProperty() @IsString() @Length(1, 100) serviceId!: string;
  @ApiProperty({ enum: TicketType }) @IsEnum(TicketType) type!: TicketType;
  @ApiProperty({ minimum: 1, maximum: 3 }) @IsInt() @Min(1) @Max(3) impact!: number;
  @ApiProperty({ minimum: 1, maximum: 3 }) @IsInt() @Min(1) @Max(3) urgency!: number;
}
export class TicketQueryDto {
  @ApiPropertyOptional({ enum: ['warning', 'overdue', 'paused'] })
  @IsOptional()
  @IsIn(['warning', 'overdue', 'paused'])
  sla?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) search?: string;
  @ApiPropertyOptional({ enum: TicketStatus })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;
  @ApiPropertyOptional({ enum: Priority }) @IsOptional() @IsEnum(Priority) priority?: Priority;
  @ApiPropertyOptional({ enum: TicketType }) @IsOptional() @IsEnum(TicketType) type?: TicketType;
  @ApiPropertyOptional() @IsOptional() @IsString() serviceId?: string;
  @ApiPropertyOptional({ enum: ['all', 'me', 'unassigned'] })
  @IsOptional()
  @IsIn(['all', 'me', 'unassigned'])
  assignment?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() from?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() to?: string;
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  page: number = 1;
  @ApiPropertyOptional({ default: 20 }) @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize =
    20;
}
export class TicketEventDto {
  @ApiProperty() id!: string;
  @ApiProperty() actorName!: string;
  @ApiProperty() action!: string;
  @ApiProperty() detail!: string;
  @ApiProperty() createdAt!: string;
}
export class TicketDto {
  @ApiProperty() reopenCount!: number;
  @ApiProperty({ type: SlaClockDto }) sla!: SlaClockDto;
  @ApiProperty() id!: string;
  @ApiProperty() code!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty({ enum: TicketType }) type!: TicketType;
  @ApiProperty({ enum: TicketStatus }) status!: TicketStatus;
  @ApiProperty({ enum: Priority }) priority!: Priority;
  @ApiProperty() impact!: number;
  @ApiProperty() urgency!: number;
  @ApiProperty() serviceId!: string;
  @ApiProperty() serviceName!: string;
  @ApiProperty() teamId!: string;
  @ApiProperty() teamName!: string;
  @ApiProperty() requesterId!: string;
  @ApiProperty() requesterName!: string;
  @ApiProperty({ type: String, nullable: true }) assigneeId!: string | null;
  @ApiProperty({ type: String, nullable: true }) assigneeName!: string | null;
  @ApiProperty() version!: number;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
  @ApiProperty() responseTargetMinutes!: number;
  @ApiProperty() resolutionTargetMinutes!: number;
  @ApiProperty({ type: String, nullable: true }) resolution!: string | null;
  @ApiProperty({ type: String, nullable: true }) rootCauseName!: string | null;
  @ApiProperty() canOperate!: boolean;
  @ApiProperty({ type: [TicketEventDto] }) events!: TicketEventDto[];
}
export class TicketListDto {
  @ApiProperty({ type: [TicketDto] }) items!: TicketDto[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
}
