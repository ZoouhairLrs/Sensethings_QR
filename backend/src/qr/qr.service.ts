import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import Jimp from 'jimp';
import jsQR from 'jsqr';

// Lazy import pdf2pic to allow environments without system deps
let fromBuffer: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const pdf2pic = require('pdf2pic');
  fromBuffer = pdf2pic.fromBuffer;
} catch (e) {
  fromBuffer = null;
}

type QRResultDoc = {
  fileId: string;
  pageIndex: number;
  qrText: string | null;
  classification: 'Valid' | 'Invalid' | 'Unreadable' | 'Duplicate';
  imageBase64: string;
  createdAt: Date;
};

@Injectable()
export class QrService {
  private statusMap = new Map<string, { processedPages: number; totalPages: number }>();

  constructor(
    @InjectModel('QRResult') private readonly qrModel: Model<QRResultDoc>,
  ) {}

  private getIo(): any {
    // Access io from global http server (set in main.ts)
    try {
      const anyGlobal = global as any;
      return anyGlobal.__app_io || (require('node:process') as any).io || null;
    } catch {
      return null;
    }
  }

  async processPdf(buffer: Buffer) {
    const fileId = uuidv4();
    const options = { density: 200, quality: 90, format: 'png', saveFilename: `qr_${fileId}`, savePath: '/tmp', width: 1200, height: 1600 };

    let images: { page: number; base64: string }[] = [];
    if (fromBuffer) {
      const converter = fromBuffer(buffer, options);
      const resultPages = await converter.bulk(-1, { responseType: 'base64' });
      images = resultPages.map((p: any) => ({ page: p.page - 1, base64: `data:image/png;base64,${p.base64}` }));
    } else {
      // Fallback: simple single-page placeholder if pdf2pic unavailable
      images = [{ page: 0, base64: `data:image/png;base64,` }];
    }

    const totalPages = images.length;
    this.statusMap.set(fileId, { processedPages: 0, totalPages });

    const io = this.getIo();

    for (const img of images) {
      let classification: QRResultDoc['classification'] = 'Unreadable';
      let qrText: string | null = null;
      try {
        const jimpImg = await Jimp.read(Buffer.from(img.base64.split(',')[1] || '', 'base64'));
        const { data, width, height } = jimpImg.bitmap;
        const code = jsQR(new Uint8ClampedArray(data), width, height);
        if (code && code.data) {
          qrText = code.data;
          const isValid = this.isValid(qrText);
          classification = isValid ? 'Valid' : 'Invalid';
          // Duplicate check
          const exists = await this.qrModel.exists({ fileId, qrText });
          if (exists) {
            classification = 'Duplicate';
          }
        } else {
          classification = 'Unreadable';
        }
      } catch (err) {
        classification = 'Unreadable';
      }

      try {
        await this.qrModel.create({ fileId, pageIndex: img.page, qrText, classification, imageBase64: img.base64, createdAt: new Date() });
      } catch (e: any) {
        if (e && e.code === 11000) {
          classification = 'Duplicate';
        }
      }

      const status = this.statusMap.get(fileId)!;
      status.processedPages += 1;
      this.statusMap.set(fileId, status);
      if (io) {
        io.emit('pageProcessed', { fileId, pageIndex: img.page, classification, qrText, imageBase64: img.base64 });
        io.emit('progress', { fileId, pageIndex: img.page, processedPages: status.processedPages, totalPages: status.totalPages });
      }
    }

    if (io) io.emit('done', { fileId });
    return { fileId, totalPages };
  }

  private isValid(text: string): boolean {
    const regex = process.env.VALIDATION_REGEX ? new RegExp(process.env.VALIDATION_REGEX) : /.+/;
    return regex.test(text);
  }

  async getResults(fileId: string) {
    return this.qrModel.find({ fileId }).sort({ pageIndex: 1 }).lean();
  }

  async getStatus(fileId: string) {
    return this.statusMap.get(fileId) || { processedPages: 0, totalPages: 0 };
  }
}


