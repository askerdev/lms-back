import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
} from '@nestjs/common';
import { catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';

const BAD_REQUEST_CODE = 400;

@Injectable()
export class ErrorsInterceptor implements NestInterceptor {
  intercept(_: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      catchError(
        (err): Observable<never> =>
          throwError(() => {
            const error = err?.response;
            const message = error?.message ||
              err?.message || {
                statusCode: BAD_REQUEST_CODE,
                message: err,
              };

            const code = error?.status || error?.statusCode || BAD_REQUEST_CODE;

            throw new HttpException(message, code);
          }),
      ),
    );
  }
}
