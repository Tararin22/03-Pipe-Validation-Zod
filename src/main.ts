import { z } from 'zod'; 
import { NestFactory } from '@nestjs/core';
import { VersioningType } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
  z.config(z.locales.th()); 
  const app = await NestFactory.create(AppModule);
 // app.setGlobalPrefix('api');
  app.enableVersioning({defaultVersion: '1',
    type: VersioningType.URI,
  });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
