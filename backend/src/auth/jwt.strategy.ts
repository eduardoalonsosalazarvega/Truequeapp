// src/auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'trueque_super_secreto_2025', // mismo que en JwtModule
    });
  }

  async validate(payload: any) {
    // Lo que regrese aquí estará en req.user
    return { userId: payload.sub, email: payload.email };
  }
}
