import { Controller, Get, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { QrService } from './qr.service';

@Controller('api')
export class QrController {
  constructor(private readonly qrService: QrService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.buffer) {
      return { message: 'No file uploaded' };
    }
    const { fileId, totalPages } = await this.qrService.processPdf(file.buffer);
    return { fileId, message: 'Processing started', totalPages };
  }

  @Get('results')
  async getResults(@Query('fileId') fileId: string) {
    return this.qrService.getResults(fileId);
  }

  @Get('status')
  async getStatus(@Query('fileId') fileId: string) {
    return this.qrService.getStatus(fileId);
  }
}


