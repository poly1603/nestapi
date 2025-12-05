import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { FileEntity } from './entities/file.entity';
import { QueryFileDto } from './dto/upload-file.dto';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private uploadDir: string;

  constructor(
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly configService: ConfigService,
  ) {
    this.uploadDir = this.configService.get('UPLOAD_DIR', './uploads');
    // 确保上传目录存在
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(
    file: Express.Multer.File,
    uploaderId: string,
    options?: {
      businessType?: string;
      businessId?: string;
      isPublic?: boolean;
      remark?: string;
    },
  ): Promise<FileEntity> {
    const ext = path.extname(file.originalname).toLowerCase();
    const storageName = `${uuidv4()}${ext}`;
    const dateDir = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const relativePath = path.join(dateDir, storageName);
    const absolutePath = path.join(this.uploadDir, relativePath);

    // 确保日期目录存在
    const dirPath = path.dirname(absolutePath);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    // 保存文件
    fs.writeFileSync(absolutePath, file.buffer);

    // 构建访问URL
    const baseUrl = this.configService.get('APP_URL', 'http://localhost:3003');
    const url = `${baseUrl}/uploads/${relativePath.replace(/\\/g, '/')}`;

    // 保存文件记录
    const fileEntity = this.fileRepository.create({
      originalName: file.originalname,
      storageName,
      path: relativePath,
      url,
      mimeType: file.mimetype,
      extension: ext.slice(1),
      size: file.size,
      storageType: 'local',
      uploaderId,
      businessType: options?.businessType,
      businessId: options?.businessId,
      isPublic: options?.isPublic ?? false,
      remark: options?.remark,
    });

    return this.fileRepository.save(fileEntity);
  }

  async uploadMultiple(
    files: Express.Multer.File[],
    uploaderId: string,
    options?: {
      businessType?: string;
      businessId?: string;
      isPublic?: boolean;
    },
  ): Promise<FileEntity[]> {
    const results: FileEntity[] = [];
    for (const file of files) {
      const result = await this.upload(file, uploaderId, options);
      results.push(result);
    }
    return results;
  }

  async findAll(query: QueryFileDto) {
    const { page = 1, limit = 20, businessType, mimeType, keyword } = query;
    const where: any = {};

    if (businessType) {
      where.businessType = businessType;
    }
    if (mimeType) {
      where.mimeType = Like(`${mimeType}%`);
    }
    if (keyword) {
      where.originalName = Like(`%${keyword}%`);
    }

    const [items, total] = await this.fileRepository.findAndCount({
      where,
      relations: ['uploader'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<FileEntity> {
    const file = await this.fileRepository.findOne({
      where: { id },
      relations: ['uploader'],
    });
    if (!file) {
      throw new NotFoundException('文件不存在');
    }
    return file;
  }

  async remove(id: string): Promise<void> {
    const file = await this.findOne(id);

    // 删除物理文件
    const absolutePath = path.join(this.uploadDir, file.path);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await this.fileRepository.remove(file);
  }

  async getFileBuffer(id: string): Promise<{ buffer: Buffer; file: FileEntity }> {
    const file = await this.findOne(id);
    const absolutePath = path.join(this.uploadDir, file.path);

    if (!fs.existsSync(absolutePath)) {
      throw new NotFoundException('文件不存在于服务器');
    }

    const buffer = fs.readFileSync(absolutePath);
    return { buffer, file };
  }

  async getStatistics() {
    const total = await this.fileRepository.count();
    const totalSize = await this.fileRepository
      .createQueryBuilder('file')
      .select('SUM(file.size)', 'totalSize')
      .getRawOne();

    const byType = await this.fileRepository
      .createQueryBuilder('file')
      .select('file.mimeType', 'mimeType')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(file.size)', 'size')
      .groupBy('file.mimeType')
      .getRawMany();

    return {
      total,
      totalSize: totalSize?.totalSize || 0,
      byType,
    };
  }
}
