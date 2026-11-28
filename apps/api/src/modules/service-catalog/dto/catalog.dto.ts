import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { NamedInputDto, NamedDto } from '../../organization/dto/organization.dto';
export class ServiceInputDto extends NamedInputDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(2000) description?: string;
  @ApiProperty() @IsString() teamId!: string;
}
export class ServiceDto extends NamedDto {
  @ApiProperty() description!: string;
  @ApiProperty() teamId!: string;
  @ApiProperty() teamName!: string;
}
export class CatalogDto {
  @ApiProperty({ type: [ServiceDto] }) services!: ServiceDto[];
  @ApiProperty({ type: [NamedDto] }) rootCauses!: NamedDto[];
}
