// src/app.module.ts
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProfilesModule } from './profiles/profiles.module';
import { ItemsModule } from './items/items.module';


@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ProfilesModule,
    ItemsModule, // <-- agregamos AuthModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
