import { DocumentBuilder } from '@nestjs/swagger';

export const SwaggerConfig = new DocumentBuilder()
  .setTitle('storoom')
  .setVersion('1.0')
  .addBearerAuth()
  .build();
