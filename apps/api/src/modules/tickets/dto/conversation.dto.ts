import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, IsBoolean, IsString, Length } from 'class-validator';
import { Type, Transform } from 'class-transformer';
export class AttachmentInputDto {
  @ApiProperty() @Type(() => Number) @IsInt() @Min(0) version!: number;
  @ApiPropertyOptional({ default: false })
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  internal: boolean = false;
}
export class CommentInputDto extends AttachmentInputDto {
  @ApiProperty()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(10, 5000)
  body!: string;
}
export class CommentDto {
  @ApiProperty() id!: string;
  @ApiProperty() actorName!: string;
  @ApiProperty() body!: string;
  @ApiProperty() internal!: boolean;
  @ApiProperty() createdAt!: string;
}
export class AttachmentDto {
  @ApiProperty() id!: string;
  @ApiProperty() actorName!: string;
  @ApiProperty() filename!: string;
  @ApiProperty() size!: number;
  @ApiProperty() internal!: boolean;
  @ApiProperty() createdAt!: string;
}
export class ConversationDto {
  @ApiProperty({ type: [CommentDto] }) comments!: CommentDto[];
  @ApiProperty({ type: [AttachmentDto] }) attachments!: AttachmentDto[];
}
