import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, Length, IsBoolean, IsOptional } from 'class-validator';
export class NamedInputDto {
  @ApiProperty() @IsString() @Length(2, 120) name!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() active?: boolean;
}
export class NamedDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() active!: boolean;
}
export class OrganizationDto {
  @ApiProperty({ type: [NamedDto] }) departments!: NamedDto[];
  @ApiProperty({ type: [NamedDto] }) teams!: NamedDto[];
}
