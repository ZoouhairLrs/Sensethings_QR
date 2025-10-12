import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QrModule } from './qr/qr.module';
import { SocketModule } from './sockets/socket.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sensethings'),
    QrModule,
    SocketModule,
  ],
})
export class AppModule {}


