import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

@Injectable()
export class ValidationPipe implements PipeTransform<unknown> {
  async transform(
    value: unknown,
    { metatype }: ArgumentMetadata,
  ): Promise<unknown> {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }
    const object = plainToClass(metatype, value);
    if (!object) {
      throw new BadRequestException();
    }
    const errors = await validate(object);
    if (errors.length) {
      throw new BadRequestException(errors);
    }
    return object;
  }

  private toValidate(
    metatype: string | boolean | number | Array<unknown> | unknown,
  ): boolean {
    const types: Array<string | boolean | number | Array<unknown> | unknown> = [
      String,
      Boolean,
      Number,
      Array,
      Object,
    ];
    return !types.includes(metatype);
  }
}
