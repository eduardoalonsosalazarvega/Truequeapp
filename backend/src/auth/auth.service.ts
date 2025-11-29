// src/auth/auth.service.ts
import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // REGISTRO
  async register(dto: RegisterDto) {
    const { email, password, full_name } = dto;

    // 1) Verificar si el email ya existe
    const existing = await this.prisma.users.findUnique({
      where: { email },
    });

    if (existing) {
      throw new BadRequestException('El correo ya está registrado');
    }

    // 2) Hashear contraseña
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 3) Crear usuario en tabla users
    const user = await this.prisma.users.create({
      data: {
        email,
        password_hash: passwordHash,
        // created_at se llena solo por default
      },
    });

    // 4) El perfil se crea por trigger en la BD (handle_new_user)
    //    Opcional: actualizar el nombre completo en profiles
    await this.prisma.profiles.update({
      where: { id: user.id },
      data: {
        full_name,
        email, // por si acaso
      },
    });

    // 5) Generar token
    const token = await this.generateToken(user.id, user.email);

    return {
      message: 'Usuario registrado correctamente',
      user: {
        id: user.id,
        email: user.email,
        full_name,
      },
      access_token: token,
    };
  }

  // LOGIN
  async login(dto: LoginDto) {
    const { email, password } = dto;

    // 1) Buscar usuario
    const user = await this.prisma.users.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2) Comparar contraseñas
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3) Token
    const token = await this.generateToken(user.id, user.email);

    // 4) Buscar perfil para devolver nombre
    const profile = await this.prisma.profiles.findUnique({
      where: { id: user.id },
    });

    return {
      message: 'Login exitoso',
      user: {
        id: user.id,
        email: user.email,
        full_name: profile?.full_name ?? null,
      },
      access_token: token,
    };
  }

  // MÉTODO PRIVADO PARA GENERAR JWT
  private async generateToken(userId: string, email: string): Promise<string> {
    const payload = { sub: userId, email };
    return this.jwtService.signAsync(payload);
  }
}
