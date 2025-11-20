import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { AuthGuard } from '../users/guards/auth.guard';
import { CurrentUser } from '../users/decorators/current-user.decorator';
import type { JWTPayloadType } from '../utils/types';
import { CreateReviewDto } from './dtos/create-reviews.dto';
import { UpdateReviewDto } from './dtos/update-review.dto';
import { UserType } from '../utils/enums';
import { AuthRolesGuard } from '../users/guards/auth-roles.guard';
import { Roles } from '../users/decorators/user-role.decorator';
import { ApiQuery, ApiSecurity } from '@nestjs/swagger';

@Controller('/api/reviews')
export class ReviewController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post(':productId')
  @UseGuards(AuthGuard)
  @ApiSecurity('bearer')
  async createNewReview(
    @CurrentUser() payload: JWTPayloadType,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: CreateReviewDto,
  ) {
    return await this.reviewsService.createReview(productId, payload.id, body);
  }

  @Get()
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  @ApiQuery({
    name: 'pageNumber',
    required: false,
    type: 'number',
  })
  @ApiQuery({
    name: 'reviewPerPage',
    required: false,
    type: 'number',
  })
  @ApiSecurity('bearer')
  async getAllReviews(
    @Query('pageNumber', ParseIntPipe) pageNumber?: number,
    @Query('reviewPerPage', ParseIntPipe) reviewPerPage?: number,
  ) {
    return this.reviewsService.getAllReviews(pageNumber, reviewPerPage);
  }

  @Get(':id')
  async getReview(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.getReviewBy(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @ApiSecurity('bearer')
  async updateReview(
    @CurrentUser() payload: JWTPayloadType,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateReviewDto,
  ) {
    return this.reviewsService.update(id, payload.id, body);
  }

  @Delete(':id')
  @Roles(UserType.ADMIN, UserType.NORMAL_USER)
  @UseGuards(AuthRolesGuard)
  @ApiSecurity('bearer')
  async deleteReview(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return this.reviewsService.deleteReview(id, payload);
  }
}
