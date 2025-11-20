import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsNotEmpty,
  Min,
  Length,
  IsOptional,
} from 'class-validator';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  //   @MinLength(3)
  //   @MaxLength(150)
  @Length(3, 150)
  @ApiProperty()
  title: string;

  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Length(10, 500)
  @ApiPropertyOptional()
  description: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0, { message: 'price should not be less than 0' })
  @ApiProperty()
  price: number;
}
