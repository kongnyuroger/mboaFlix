import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';
import { UsersService } from '../../users/users.service';
import { SafeUser } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      clientID: configService.getOrThrow<string>('google.clientId'),
      clientSecret: configService.getOrThrow<string>('google.clientSecret'),
      callbackURL: `${configService.getOrThrow<string>('app.apiUrl')}/auth/google/callback`,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
  ): Promise<SafeUser> {
    const googleId = profile.id;
    const email = profile.emails?.[0]?.value;
    if (!email) {
      throw new UnauthorizedException('Google account has no email');
    }

    let user = await this.usersService.findByGoogleId(googleId);

    if (!user) {
      const existingByEmail = await this.usersService.findByEmail(email);
      user = existingByEmail
        ? await this.usersService.update(existingByEmail.id, { googleId })
        : await this.usersService.create({
            email,
            name: profile.displayName,
            googleId,
            avatar: profile.photos?.[0]?.value,
          });
    }

    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }
}
