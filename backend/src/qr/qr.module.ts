import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QrController } from './qr.controller';
import { QrService } from './qr.service';
import { QRResultSchema } from './schemas/qr-result.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'QRResult', schema: QRResultSchema }]),
  ],
  controllers: [QrController],
  providers: [QrService],
})
export class QrModule {}


