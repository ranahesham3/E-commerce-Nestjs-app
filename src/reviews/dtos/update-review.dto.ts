import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateReviewDto {
  @IsNumber()
  @IsOptional()
  @IsNotEmpty()
  @Min(0, { message: 'rating should not be less than 0' })
  @Max(5, { message: 'rating should not be more than 5' })
  @ApiPropertyOptional()
  rating?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @MinLength(2)
  @ApiPropertyOptional()
  comment?: string;
}
