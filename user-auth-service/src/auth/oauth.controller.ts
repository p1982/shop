import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { PassportValidateResult } from '@shop/shared';

/**
 * OAuth Controller
 * 
 * Handles OAuth authentication flows for Google and Facebook.
 * 
 * OAuth Flow:
 * 1. User clicks "Sign in with Google/Facebook" button
 * 2. Frontend redirects to /auth/google or /auth/facebook
 * 3. Passport redirects to OAuth provider (Google/Facebook)
 * 4. User authorizes the application
 * 5. OAuth provider redirects back to callback URL
 * 6. Passport validates the OAuth token and calls strategy.validate()
 * 7. Strategy creates/updates user and generates JWT tokens
 * 8. User is redirected to frontend with tokens in cookies
 * 
 * @controller oauth
 */
@Controller('auth')
export class OAuthController {
  /**
   * Initiate Google OAuth flow
   * 
   * Redirects user to Google OAuth consent screen.
   * After authorization, Google redirects to /auth/google/redirect callback.
   * 
   * @route GET /auth/google
   */
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Passport handles the redirect automatically
    // This method is never called, but required for route registration
  }

  /**
   * Google OAuth callback
   * 
   * Handles the redirect from Google after user authorization.
   * Passport validates the OAuth token and calls GoogleStrategy.validate().
   * Strategy creates/updates user and generates JWT tokens.
   * Tokens are set as HTTP-only cookies and user is redirected to frontend.
   * 
   * @route GET /auth/google/redirect
   * @param req - Express request object
   * @param res - Express response object
   */
  @Get('google/redirect')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    // After successful OAuth, Passport attaches PassportValidateResult to request
    // PassportValidateResult contains { user, token } where token is accessToken
    const result = (req as unknown as { user?: PassportValidateResult }).user;

    if (result && result.user && result.token) {
      // Cookies are already set by AuthService.findOrCreateUserByProvider
      // Redirect to frontend with success message
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}?oauth=success&provider=google`);
    } else {
      // Redirect to frontend with error message
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}?oauth=error&provider=google`);
    }
  }

  /**
   * Initiate Facebook OAuth flow
   * 
   * Redirects user to Facebook OAuth consent screen.
   * After authorization, Facebook redirects to /auth/facebook/redirect callback.
   * 
   * @route GET /auth/facebook
   */
  @Get('facebook')
  @UseGuards(AuthGuard('facebook'))
  async facebookAuth() {
    // Passport handles the redirect automatically
    // This method is never called, but required for route registration
  }

  /**
   * Facebook OAuth callback
   * 
   * Handles the redirect from Facebook after user authorization.
   * Passport validates the OAuth token and calls FacebookStrategy.validate().
   * Strategy creates/updates user and generates JWT tokens.
   * Tokens are set as HTTP-only cookies and user is redirected to frontend.
   * 
   * @route GET /auth/facebook/redirect
   * @param req - Express request object
   * @param res - Express response object
   */
  @Get('facebook/redirect')
  @UseGuards(AuthGuard('facebook'))
  async facebookAuthRedirect(@Req() req: Request, @Res() res: Response) {
    // After successful OAuth, Passport attaches PassportValidateResult to request
    // PassportValidateResult contains { user, token } where token is accessToken
    const result = (req as unknown as { user?: PassportValidateResult }).user;

    if (result && result.user && result.token) {
      // Cookies are already set by AuthService.findOrCreateUserByProvider
      // Redirect to frontend with success message
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}?oauth=success&provider=facebook`);
    } else {
      // Redirect to frontend with error message
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}?oauth=error&provider=facebook`);
    }
  }
}

