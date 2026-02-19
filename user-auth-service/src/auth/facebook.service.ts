import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-facebook';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';
import { PassportValidateResult } from '@shop/shared';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('FACEBOOK_APP_ID'),
      clientSecret: configService.get<string>('FACEBOOK_APP_SECRET'),
      callbackURL:
        configService.get<string>('FACEBOOK_CALLBACK_URL') ||
        'http://localhost:4200/api/auth/facebook/redirect',
      profileFields: ['id', 'name', 'email'],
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
      'facebook',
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
