import { ApiProperty } from '@nestjs/swagger';

export class ImageUploadDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: true,
    name: 'image',
  })
  file: Express.Multer.File;
}
