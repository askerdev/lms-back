import { JwtDto } from '../../modules/auth/dto';

export class ErrorOutDto<T = unknown> {
  readonly success: boolean;
  readonly error: T;

  constructor(error: any) {
    this.success = false;
    this.error =
      error?.response?.data || error?.response || error?.message || error;
  }
}

export interface ISuccessDefaultOut extends Record<string, unknown> {
  status?: 'success';
}

export class SuccessOutDto<T = Record<string, unknown>> {
  readonly success: boolean;
  readonly jwt: JwtDto;

  readonly data: T | ISuccessDefaultOut;

  constructor(data?: T | null, jwt?: JwtDto) {
    this.success = true;

    this.jwt = jwt;

    if (data) {
      this.data = data || { status: 'success' };
    }
  }
}

export type THttpOut<S = unknown, E = unknown> = Promise<
  SuccessOutDto<S> | ErrorOutDto<E>
>;
