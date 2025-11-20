import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dtos/register.dto';
import * as bcrypt from 'bcrypt';
import { SALT } from '../utils/constants';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';
import { AccessTokenType, JWTPayloadType } from '../utils/types';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserType } from '../utils/enums';
import { AuthProvider } from './auth.provider';
import path, { join } from 'path';
import { unlink } from 'fs/promises';
import { ResetPasswordDto } from './dtos/reset-password.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly authProvider: AuthProvider,
  ) {}

  /**
   * create new user
   * @param registerDto  data for creating new user
   * @returns JWT
   */
  async register(registerDto: RegisterDto) {
    return this.authProvider.register(registerDto);
  }

  /**
   * log in user
   * @param loginDto data for log in user account
   * @returns jwt
   */
  async login(loginDto: LoginDto) {
    return this.authProvider.login(loginDto);
  }

  /**
   * get current user (loggedin user)
   * @param id current user id
   * @returns user
   */
  async getCurrentUser(id: number): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) throw new NotFoundException(`user not found`);

    return user;
  }

  getAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  /**
   * Update User
   * @param id id of the logged in user
   * @param updateUserDto data for updating user
   * @returns updated user
   */
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const { password, username } = updateUserDto;

    const user = await this.getCurrentUser(id);

    user.username = username ?? user.username;
    if (password) user.password = await bcrypt.hash(password, SALT);

    await user.save();
    return user;
  }

  /**
   * delete user
   * @param id id of the user
   * @param payload JWTPayload
   * @returns a cuccess message
   */
  async delete(id: number, payload: JWTPayloadType) {
    const user = await this.getCurrentUser(id);
    if (user.id === payload.id || payload.userType === UserType.ADMIN) {
      await this.userRepository.delete(id);
      return {
        message: `User has been deleted`,
      };
    }

    throw new ForbiddenException(`Access denied, You're not allowed`);
  }

  //-------------------profile image--------------------

  /**
   * set profile image
   * @param profileImage profile image
   * @param userId id of the loggedIn user
   * @returns updated user
   */
  async uploadProfileImg(profileImage: string, userId: number) {
    const user = await this.getCurrentUser(userId);
    if (user.profileImage) await this.removeProfileImg(userId);
    user.profileImage = profileImage;
    await user.save();
    return user;
  }

  /**
   * delete profile image
   * @param userId id of the loggedIn user
   * @returns updated user
   */
  async removeProfileImg(userId: number) {
    const user = await this.getCurrentUser(userId);
    if (user.profileImage === null)
      throw new BadRequestException(`there is no profile photo`);

    //current working dir,folder,image name
    const imagePath = join(process.cwd(), `./images/users/`, user.profileImage);
    await unlink(imagePath);

    user.profileImage = null;
    await user.save();

    return user;
  }

  //---------------------------------------

  /**
   * Verify email
   * @param userId id of the user from the link
   * @param verificationToken verification token from the link
   * @returns success message
   */
  async verifyEmail(userId: number, verificationToken: string) {
    const user = await this.getCurrentUser(userId);
    if (verificationToken !== user.verificationToken)
      throw new BadRequestException('Invalid link');
    user.isAccountVerified = true;
    user.verificationToken = null;
    await user.save();
    return {
      message: 'Your email has been verified, please log in to your account',
    };
  }

  /**
   * send reset password link
   * @param email email of hte user who wants to reset the password
   * @returns success message
   */
  async sendResetPassword(email: string) {
    return await this.authProvider.sendResetPasswordLink(email);
  }

  /**
   * get reset password link
   * @param userId id of the user
   * @param resetPasswordToken password reset token of the user
   * @returns success message
   */
  async getResetPassword(userId: number, resetPasswordToken: string) {
    return await this.authProvider.getResetPasswordLink(
      userId,
      resetPasswordToken,
    );
  }

  /**
   * reset password
   * @param dto data for reseting the password
   * @returns success message
   */
  async resetPassword(dto: ResetPasswordDto) {
    return await this.authProvider.resetPassword(dto);
  }
}
