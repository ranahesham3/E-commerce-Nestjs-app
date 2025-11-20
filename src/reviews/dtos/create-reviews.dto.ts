import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreateReviewDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(0, { message: 'rating should not be less than 0' })
  @Max(5, { message: 'rating should not be more than 5' })
  @ApiProperty()
  rating: number;

  @IsString()
  @IsOptional()
  @MinLength(2)
  @ApiPropertyOptional()
  comment: string;
}
