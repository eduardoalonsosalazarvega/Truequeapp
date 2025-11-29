// src/profiles/profiles.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  // Obtener mi perfil (a partir del userId del token)
  async getMe(userId: string) {
    if (!userId) {
      // Si llega undefined o vacío, mejor avisamos
      throw new BadRequestException('userId no proporcionado');
    }

    const profile = await this.prisma.profiles.findUnique({
      where: { id: userId }, // 👈 AQUÍ USAMOS EL ID DEL TOKEN
    });

    if (!profile) {
      throw new NotFoundException('Perfil no encontrado');
    }

    return profile;
  }

  // Actualizar mi perfil
 // Actualizar mi perfil
  async updateMe(userId: string, dto: UpdateProfileDto) {
    if (!userId) {
      throw new BadRequestException('userId no proporcionado');
    }

    const profile = await this.prisma.profiles.findUnique({
      where: { id: userId },
    });

    if (!profile) {
      throw new NotFoundException('Perfil no encontrado');
    }

    return this.prisma.profiles.update({
      where: { id: userId },
      data: {
        full_name: dto.full_name ?? profile.full_name,
        bio: dto.bio ?? profile.bio,
        location: dto.location ?? profile.location,
        phone: dto.phone ?? profile.phone,
        avatar_url: dto.avatar_url ?? profile.avatar_url,
      },
    });
  }
}
