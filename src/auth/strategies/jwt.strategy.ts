import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    const secret =
      configService.get<string>('JWT_SECRET') || 'default-secret-key';
    console.log(
      '🔑 JWT Strategy - Secret configurado:',
      secret ? 'Presente' : 'Ausente',
    );

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    console.log('🔍 JWT Strategy - Payload recebido:', payload);

    try {
      const user = await this.authService.validateUser(payload);
      console.log('👤 JWT Strategy - Usuário validado:', user);

      if (!user) {
        console.log('❌ JWT Strategy - Usuário não encontrado');
        throw new UnauthorizedException('Usuário não encontrado');
      }

      console.log('✅ JWT Strategy - Retornando usuário:', {
        id: user.id,
        email: user.email,
        name: user.name,
      });

      return user;
    } catch (error) {
      console.error('❌ JWT Strategy - Erro ao validar usuário:', error);
      throw new UnauthorizedException('Erro ao validar usuário');
    }
  }
}
