import { BadRequestException, Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

@Module({
  controllers: [UploadsController],
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: './images',
        filename: (req, file, callback) => {
          const fileName: string = `${Date.now()}-${Math.round(Math.random() * 1000000)}-${file.originalname}`;
          callback(null, fileName);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (file.mimetype.startsWith('image')) callback(null, true);
        else
          callback(new BadRequestException(`Unsupported file format`), false);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, //accept the size in bytes (2*1024*1024 = 2MB)
      },
    }),
  ],
})
export class UploadsModule {}
