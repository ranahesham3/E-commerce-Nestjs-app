import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './review.entity';
import { Repository } from 'typeorm';
import { ProductsService } from '../products/products.service';
import { UsersService } from '../users/users.service';
import { CreateReviewDto } from './dtos/create-reviews.dto';
import { UpdateReviewDto } from './dtos/update-review.dto';
import { JWTPayloadType } from '../utils/types';
import { User } from '../users/user.entity';
import { UserType } from '../utils/enums';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
  ) {}

  /**
   * create new review
   * @param productId id of the product
   * @param userId id of the user that created this review
   * @param createReviewDto data for creating new review
   * @returns the created review
   */
  async createReview(
    productId: number,
    userId: number,
    createReviewDto: CreateReviewDto,
  ): Promise<Review> {
    const product = await this.productsService.getOneBy(productId);
    const user = await this.usersService.getCurrentUser(userId);

    const review = this.reviewRepository.create({
      ...createReviewDto,
      user,
      product,
    });

    return await review.save();
  }

  /**
   * get all reviews
   * @param pageNumber number of the current page
   * @param reviewPerPage data per page
   * @returns reviews
   */
  async getAllReviews(
    pageNumber?: number,
    reviewPerPage?: number,
  ): Promise<Review[]> {
    pageNumber = pageNumber ?? 1;
    reviewPerPage = reviewPerPage ?? 5;
    return await this.reviewRepository.find({
      skip: reviewPerPage * (pageNumber - 1),
      take: reviewPerPage,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * get single review by id
   * @param id id of the review
   * @returns review
   */
  async getReviewBy(id: number): Promise<Review> {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  /**
   * update a review
   * @param reviewId id of the review
   * @param userId id of the user
   * @param updateReviewDto data to update the review
   * @returns updated review
   */
  async update(
    reviewId: number,
    userId: number,
    updateReviewDto: UpdateReviewDto,
  ): Promise<Review> {
    const review = await this.getReviewBy(reviewId);

    const { rating, comment } = updateReviewDto;
    console.log(updateReviewDto);
    if (userId !== review.user.id)
      throw new ForbiddenException(`You can't update this comment`);

    review.rating = rating ?? review.rating;
    review.comment = comment ?? review.comment;

    await review.save();
    return review;
  }

  /**
   * delete review
   * @param id id of the review
   * @param payload user's payload
   * @returns success message
   */
  async deleteReview(id: number, payload: JWTPayloadType) {
    const review = await this.getReviewBy(id);

    if (payload.id !== review.user.id || payload.userType !== UserType.ADMIN)
      throw new ForbiddenException(`You can't delete this comment`);

    await this.reviewRepository.delete({ id });
    return { message: `review with id =${id} deleted successfully` };
  }
}
