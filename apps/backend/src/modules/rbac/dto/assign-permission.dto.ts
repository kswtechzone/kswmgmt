import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignPermissionDto {
  @ApiProperty({
    example: ['perm-uuid-1', 'perm-uuid-2'],
    description: 'Array of permission IDs to assign',
  })
  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds: string[];
}
