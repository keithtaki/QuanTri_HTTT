import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, Min, Max, IsOptional, IsString, Length } from 'class-validator';
import { Priority } from '@prisma/client';
export class SlaPolicyInputDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 100) serviceId?: string;
  @ApiProperty({ enum: Priority }) @IsEnum(Priority) priority!: Priority;
  @ApiProperty() @IsInt() @Min(1) @Max(525600) responseMinutes!: number;
  @ApiProperty() @IsInt() @Min(1) @Max(525600) resolutionMinutes!: number;
  @ApiProperty() @IsInt() @Min(1) @Max(99) warningPercent!: number;
  @ApiProperty() @IsString() @Length(10, 500) reason!: string;
}
export class SlaPolicyDto extends SlaPolicyInputDto {
  @ApiProperty() id!: string;
  @ApiProperty() scopeKey!: string;
  @ApiProperty() version!: number;
  @ApiProperty() createdAt!: string;
}
export class SlaClockDto {
  @ApiProperty() policy!: string;
  @ApiProperty() calendar!: string;
  @ApiProperty() warningPercent!: number;
  @ApiProperty() responseStatus!: string;
  @ApiProperty() resolutionStatus!: string;
  @ApiProperty() responseElapsedMinutes!: number;
  @ApiProperty() resolutionElapsedMinutes!: number;
  @ApiProperty() responseRemainingMinutes!: number;
  @ApiProperty() resolutionRemainingMinutes!: number;
  @ApiProperty() responseDueAt!: string;
  @ApiProperty({ type: String, nullable: true }) resolutionDueAt!: string | null;
  @ApiProperty({ type: String, nullable: true }) responseBreachedAt!: string | null;
  @ApiProperty({ type: String, nullable: true }) resolutionBreachedAt!: string | null;
  @ApiProperty() paused!: boolean;
}
