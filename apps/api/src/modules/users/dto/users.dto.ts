import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  ArrayNotEmpty,
  ArrayUnique,
  Length,
  MaxLength,
} from 'class-validator';
import { Role } from '@prisma/client';
import { UserDto } from '../../auth/dto/auth.dto';
export class CreateUserDto {
  @ApiProperty() @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty() @IsString() @Length(2, 120) name!: string;
  @ApiProperty() @IsString() @Length(12, 128) password!: string;
  @ApiProperty({ enum: Role, isArray: true })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(Role, { each: true })
  roles!: Role[];
  @ApiPropertyOptional() @IsOptional() @IsBoolean() active?: boolean;
  @ApiPropertyOptional({ type: String, nullable: true }) @IsOptional() @IsString() departmentId?:
    string | null;
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  teamIds?: string[];
}
export class UpdateUserDto extends PartialType(CreateUserDto) {}
export class AdminUserDto extends UserDto {
  @ApiProperty() active!: boolean;
  @ApiProperty({ type: String, nullable: true }) departmentId!: string | null;
  @ApiProperty({ type: [String] }) teamIds!: string[];
}
