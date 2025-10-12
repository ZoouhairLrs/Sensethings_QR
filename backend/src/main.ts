import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';
import { Server } from 'socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.use(json({ limit: '25mb' }));
  app.use(urlencoded({ extended: true, limit: '25mb' }));

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  const server = await app.listen(port);
  // Attach Socket.IO server to the same HTTP server
  const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });
  app.setGlobalPrefix('');
  // Expose io globally for services
  (global as any).__app_io = io;

  console.log(`Backend listening on http://localhost:${port}`);
}

bootstrap();


