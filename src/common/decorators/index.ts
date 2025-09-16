import {
  createParamDecorator,
  CustomDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { AllRoles } from '../enums';

export const Cookies = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return data ? request.cookies?.[data] : request.cookies;
  },
);

export const Roles = (...roles: AllRoles[]): CustomDecorator<'roles'> => {
  const definedRoles = roles.reduce(
    (acc: Record<AllRoles, boolean> | unknown, item: AllRoles) => {
      acc[item] = true;

      return acc;
    },
    {},
  );

  return SetMetadata<'roles', unknown | Record<AllRoles, boolean>>(
    'roles',
    definedRoles,
  );
};

export const ReqUser = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    return request.user?.[data] || request.user;
  },
);

export const ReqWsUser = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToWs().getClient();

    return request.user?.[data] || request.user;
  },
);
