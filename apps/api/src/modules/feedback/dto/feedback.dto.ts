import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max, IsString, MaxLength } from 'class-validator';
export class FeedbackInputDto {
  @ApiProperty() @IsInt() @Min(0) version!: number;
  @ApiProperty() @IsInt() @Min(1) @Max(5) rating!: number;
  @ApiProperty() @IsString() @MaxLength(2000) comment!: string;
}
export class FeedbackDto {
  @ApiProperty() id!: string;
  @ApiProperty() rating!: number;
  @ApiProperty() comment!: string;
  @ApiProperty() cycle!: number;
  @ApiProperty() revision!: number;
  @ApiProperty() current!: boolean;
  @ApiProperty() createdAt!: string;
}
