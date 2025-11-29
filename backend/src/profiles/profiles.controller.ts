// src/profiles/profiles.controller.ts
import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('profiles')
@UseGuards(JwtAuthGuard) // 👈 todo lo de aquí requiere JWT
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  // GET /profiles/me  → ver mi perfil
  @Get('me')
  async getMe(@Req() req: any) {
    // El JWT payload lo definimos en JwtStrategy.validate()
    // Normalmente pusimos { sub: userId, email }
    const userId = req.user?.sub ?? req.user?.userId;

    if (!userId) {
      throw new BadRequestException('userId no encontrado en el token');
    }

    return this.profilesService.getMe(userId);
  }

  // PUT /profiles/me  → actualizar mi perfil
  @Put('me')
  async updateMe(@Req() req: any, @Body() dto: UpdateProfileDto) {
    const userId = req.user?.sub ?? req.user?.userId;

    if (!userId) {
      throw new BadRequestException('userId no encontrado en el token');
    }
    
    return this.profilesService.updateMe(userId, dto);
  }
}
