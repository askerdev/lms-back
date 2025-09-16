import { ErrorsInterceptor } from './common/interceptors';
import { SwaggerConfig } from './common/configs';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { TCommonConfigs } from './common/types';
import dayjs from 'dayjs';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import utc from 'dayjs/plugin/utc';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const commonConfigs = app.get(ConfigService).get<TCommonConfigs>('common');

  app.useWebSocketAdapter(new IoAdapter(app));
  app.useGlobalInterceptors(new ErrorsInterceptor());

  SwaggerModule.setup(
    'api',
    app,
    SwaggerModule.createDocument(app, SwaggerConfig),
  );

  app.enableCors({
    origin: commonConfigs.origin,
    credentials: true,
  });

  dayjs.extend(weekOfYear);
  dayjs.extend(utc);

  await app.listen(commonConfigs.port || 4000);
}

bootstrap();
