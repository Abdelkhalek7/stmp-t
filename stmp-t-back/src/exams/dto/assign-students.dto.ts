import { IsArray, IsMongoId, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignStudentsDto {
  @ApiProperty({
    example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'],
    description: 'Array of student user IDs to assign to this exam',
  })
  @IsArray()
  @IsMongoId({ each: true })
  @ArrayMinSize(1)
  studentIds: string[];
}
