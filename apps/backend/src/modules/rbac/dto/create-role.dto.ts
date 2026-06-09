import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsArray,
  IsUUID,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoleSlug } from '@prisma/client';

export class CreateRoleDto {
  @ApiProperty({ example: 'Manager' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ enum: RoleSlug, example: 'MANAGER' })
  @IsEnum(RoleSlug)
  @IsNotEmpty()
  slug: RoleSlug;

  @ApiPropertyOptional({ example: 'Can manage team members and projects' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  isSystem?: boolean;

  @ApiPropertyOptional({
    example: ['permission-uuid-1', 'permission-uuid-2'],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  permissionIds?: string[];
}
