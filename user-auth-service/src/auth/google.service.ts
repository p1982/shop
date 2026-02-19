import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { PassportValidateResult } from '@shop/shared';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_APP_ID'),
      clientSecret: configService.get<string>('GOOGLE_APP_SECRET'),
      callbackURL:
        configService.get<string>('GOOGLE_CALLBACK_URL') ||
        'http://localhost:4200/api/auth/google/redirect',
      scope: ['email', 'profile'],
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    profile: Profile,
  ): Promise<PassportValidateResult> {
    const res: Response = req.res;

    const oauthResult = await this.authService.findOrCreateUserByProvider(
      profile,
      'google',
      res,
    );

    // PassportValidateResult expects { user, token }
    // token should be accessToken for Passport
    return {
      user: oauthResult.user,
      token: oauthResult.accessToken, // Pass accessToken as token
    };
  }
}
