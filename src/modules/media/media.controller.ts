import {
  Controller,
  Delete,
  Get,
  HttpStatus,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import * as fs from 'fs/promises';
import { bytesToMb, editFileName } from '../../common/utils/imagesUtils';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { JwtGuard } from '../../common/auth';
import { Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ErrorOutDto, SuccessOutDto } from 'src/common/types';

@ApiTags('Media')
@Controller('/media')
export class MediaController {
  @ApiBearerAuth()
  @Post('/')
  @UseGuards(JwtGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './files',
        filename: editFileName,
      }),
      limits: {
        fileSize: 400000000,
      },
    }),
  )
  async uploadedFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 400000000 })],
      }),
    )
    file: Express.Multer.File,
  ) {
    return new SuccessOutDto({ name: file.filename });
  }

  @Get('/:path')
  seeUploadedFile(@Param('path') file: string, @Res() res: Response) {
    return res.sendFile(file, { root: './files' });
  }

  @ApiBearerAuth()
  @Delete('/:path')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async deleteFile(@Param('path') fileName: string, @Res() response: Response) {
    try {
      await fs.unlink(`./files/${fileName}`);
      response.status(HttpStatus.OK).send();
    } catch (error) {
      response.status(HttpStatus.BAD_REQUEST).send();
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Get('/metadata/:path')
  async getMetadata(@Param('path') fileName: string) {
    try {
      const metadata = await fs.stat(`./files/${fileName}`);
      return new SuccessOutDto({
        size: bytesToMb(metadata.size),
      });
    } catch (_) {
      return new ErrorOutDto('file not found');
    }
  }
}
