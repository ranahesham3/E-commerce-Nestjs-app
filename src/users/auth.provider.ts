import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dtos/register.dto';
import * as bcrypt from 'bcrypt';
import { SALT } from '../utils/constants';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';
import { JWTPayloadType } from '../utils/types';
import { MailService } from '../mail/mail.service';
import { randomBytes } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { ResetPasswordDto } from './dtos/reset-password.dto';

@Injectable()
export class AuthProvider {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly config: ConfigService,
  ) {}

  /**
   * create new user
   * @param registerDto  data for creating new user
   * @returns successs message
   */
  async register(registerDto: RegisterDto) {
    const { email, password, username } = registerDto;
    if (await this.userRepository.findOneBy({ email }))
      throw new BadRequestException('This user already exist');

    const hashedPassword = await bcrypt.hash(password, SALT);
    let newUser = this.userRepository.create({
      username,
      email,
      password: hashedPassword,
      verificationToken: randomBytes(32).toString('hex'),
    });

    newUser = await this.userRepository.save(newUser);

    //email verification
    const link = this.generateLink(newUser.id, newUser.verificationToken!);
    await this.mailService.sendVerifyEmail(newUser.email, link);

    return {
      message:
        'Verification token has been sent to your email, please verify your email',
    };
  }

  /**
   * log in user
   * @param loginDto data for log in user account
   * @returns jwt
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.userRepository.findOneBy({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      throw new BadRequestException('Invalid Email or Password');
    if (user.verificationToken) {
      //email verification
      const link = this.generateLink(user.id, user.verificationToken);
      await this.mailService.sendVerifyEmail(user.email, link);
      return {
        message:
          'Verification token has been sent to your email, please verify your email',
      };
    }
    //Generate jwt tokens
    const accessToken = await this.genarateJWT({
      id: user.id,
      userType: user.userType,
    });

    //email
    await this.mailService.sendLoginEmail(user.email);

    return { accessToken };
  }

  /**
   * send reset password link
   * @param email email of hte user who wants to reset the password
   * @returns success message
   */
  async sendResetPasswordLink(email: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user)
      throw new BadRequestException('User with given emaildoes not exist');

    user.resetPasswordToken = randomBytes(32).toString('hex');
    await user.save();

    const link = `${this.config.get<string>('CLIENT_DOMAIN')}/reset-password/${user.id}/${user.resetPasswordToken}`;
    await this.mailService.sendResetPasswordEmail(email, link);

    return {
      message: 'Password reset link has been sent to your email',
    };
  }

  /**
   * get reset password link
   * @param userId id of the user
   * @param resetPasswordToken password reset token of the user
   * @returns success message
   */
  async getResetPasswordLink(userId: number, resetPasswordToken: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('Invalid link');

    if (user.resetPasswordToken !== resetPasswordToken)
      throw new BadRequestException('Invalid link');

    return {
      message: 'Valid link',
    };
  }

  /**
   * reset password
   * @param dto data for reseting the password
   * @returns success message
   */
  async resetPassword(dto: ResetPasswordDto) {
    const { password, userId, resetPasswordToken } = dto;

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('Invalid link');

    if (user.resetPasswordToken !== resetPasswordToken)
      throw new BadRequestException('Invalid link');

    user.password = await bcrypt.hash(password, SALT);
    user.resetPasswordToken = null;
    await user.save();

    return {
      message: 'Password reset successfully, please log in',
    };
  }

  //-----------------------------------------------------------------------------------------

  /**
   * Generate JWT token
   * @param payload JWT payload
   * @returns token
   */
  private async genarateJWT(payload: JWTPayloadType): Promise<string> {
    return await this.jwtService.signAsync(payload);
  }

  /**
   * Generate Link
   * @param userId id of the user
   * @param verificationToken verification token of the user
   * @returns link
   */
  private generateLink(userId: number, verificationToken: string) {
    return `${this.config.get<string>('DOMAIN')}/api/users/verify-email/${userId}/${verificationToken}`;
  }
}
