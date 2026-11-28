import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, IsIn, IsOptional, IsString, MaxLength, IsEnum, Max } from 'class-validator';
import { TicketType } from '@prisma/client';
export class WorkflowDto {
  @ApiProperty() @IsInt() @Min(0) version!: number;
  @ApiProperty({
    enum: [
      'ACCEPT',
      'CLOSE',
      'REOPEN',
      'APPLY_SLA',
      'CLASSIFY',
      'ASSIGN',
      'START',
      'WAIT',
      'RESOLVE',
      'CANCEL',
    ],
  })
  @IsIn([
    'ACCEPT',
    'CLOSE',
    'REOPEN',
    'APPLY_SLA',
    'CLASSIFY',
    'ASSIGN',
    'START',
    'WAIT',
    'RESOLVE',
    'CANCEL',
  ])
  action!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) teamId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) assigneeId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) serviceId?: string;
  @ApiPropertyOptional({ enum: TicketType }) @IsOptional() @IsEnum(TicketType) type?: TicketType;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(3) impact?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(3) urgency?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) rootCauseId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(5000) note?: string;
}
export class OperatorOptionDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}
export class WorkflowOptionsDto {
  @ApiProperty({ type: [OperatorOptionDto] }) operators!: OperatorOptionDto[];
  @ApiProperty({ type: [OperatorOptionDto] }) teams!: OperatorOptionDto[];
}
