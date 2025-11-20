import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import type { Express, Response } from 'express';
import { FilesUploadDto } from './dtos/files-upload.dto';
import { FileUploadDto } from './dtos/file-upload.dto';

@Controller('api/uploads')
export class UploadsController {
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FileUploadDto, description: 'uploading multiple images' })
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException(`No file provided`);

    return { message: `File uploaded successfully` };
  }

  @Post('multiple-files')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FilesUploadDto, description: 'uploading multiple images' })
  uploadMultipleFiles(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0)
      throw new BadRequestException(`No file provided`);

    return { message: `Files uploaded successfully` };
  }

  @Get(':image')
  showUploadedImage(@Param('image') image: string, @Res() res: Response) {
    res.sendFile(image, { root: 'images' });
  }
}
