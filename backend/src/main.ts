import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = configureApp(app);
  const logger = new Logger('Bootstrap');

  const port = configService.get<number>('port') ?? 4000;
  await app.listen(port);
  logger.log(`Huurbaken API listening on http://localhost:${port}/api`);
  logger.log(`Swagger documentation available at http://localhost:${port}/api/docs`);
}

void bootstrap();
