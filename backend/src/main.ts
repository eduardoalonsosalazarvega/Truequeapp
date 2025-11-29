import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitamos CORS para Angular
  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true,
  });

  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,          // Ignora campos extra no definidos en el DTO
      forbidNonWhitelisted: true, // Lanza error si mandan cosas de más
      transform: true,          // Convierte tipos automáticamente
    }),
  );

  await app.listen(3000);
  console.log('Backend escuchando en http://localhost:3000');
}
bootstrap();
