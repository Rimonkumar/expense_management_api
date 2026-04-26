import { Controller, Post, Get, Param, UseInterceptors, UploadedFile, UseGuards, Req, Res, BadRequestException, NotFoundException, StreamableFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { createReadStream, existsSync } from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { v4 as uuidv4 } from 'uuid';

@Controller('uploads')
export class UploadsController {
  
  @Post('receipt')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req: any, file, cb) => {
        const uniqueSuffix = uuidv4();
        cb(null, `${req.user.userId}-${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
        return cb(new BadRequestException('Only image (jpg, png) and PDF files are allowed!'), false);
      }
      cb(null, true);
    },
    limits: { fileSize: 3 * 1024 * 1024 }, // 3MB limit
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file) throw new BadRequestException('File is required');
    
    return {
      fileId: file.filename,
      url: `/api/uploads/${file.filename}`,
      mime: file.mimetype,
      size: file.size,
    };
  }

  @Get(':filename')
  @UseGuards(JwtAuthGuard)
  async serveFile(@Param('filename') filename: string, @Req() req: any, @Res({ passthrough: true }) res: any) {
    // Security: Check if the file belongs to the logged-in user
    // Filename format: userId-uuid.ext
    if (!filename.startsWith(req.user.userId)) {
      throw new NotFoundException('File not found or access denied');
    }

    const filePath = join(process.cwd(), 'uploads', filename);
    if (!existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }

    const file = createReadStream(filePath);
    return new StreamableFile(file);
  }
}
