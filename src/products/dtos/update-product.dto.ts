import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsNotEmpty,
  Min,
  Length,
  IsOptional,
} from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Length(3, 150)
  @ApiPropertyOptional()
  title?: string;

  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Length(10, 500)
  @ApiPropertyOptional()
  description: string;

  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  @Min(0, { message: 'price should not be less than 0' })
  @ApiPropertyOptional()
  price?: number;
}
