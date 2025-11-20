import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, RequestTimeoutException } from '@nestjs/common';
import { EMAIL_FROM } from '../utils/constants';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  /**
   * sending email after user logged in his account
   * @param email email of the logged in user
   */
  async sendLoginEmail(email: string) {
    try {
      const today = new Date();
      await this.mailerService.sendMail({
        to: email,
        from: EMAIL_FROM,
        subject: 'User Logged in',
        template: 'login',
        context: { email, today },
      });
    } catch (err) {
      console.log(err);
      throw new RequestTimeoutException();
    }
  }

  /**
   * sending email after user logged in his account
   * @param email email of the registered user
   * @param link link with id of the user and verification token
   */
  async sendVerifyEmail(email: string, link: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        from: EMAIL_FROM,
        subject: 'Verify your account',
        template: 'verify-email',
        context: { link },
      });
    } catch (err) {
      console.log(err);
      throw new RequestTimeoutException();
    }
  }

  /**
   * sending reset password email
   * @param email email of the user
   * @param resetPasswordLink  link with id of the user and reset password token
   */
  async sendResetPasswordEmail(email: string, resetPasswordLink: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        from: EMAIL_FROM,
        subject: 'Reset password',
        template: 'reset-password',
        context: { resetPasswordLink },
      });
    } catch (err) {
      console.log(err);
      throw new RequestTimeoutException();
    }
  }
}
