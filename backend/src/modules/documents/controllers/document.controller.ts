import type { Request, Response } from 'express';
import multer from 'multer';
import { ValidationError } from '../../../common/errors/app.error';
import { asyncHandler } from '../../../utils/async-handler.util';
import { allowedMimeTypes, maxFileSizeBytes } from '../../../config/env.config';
import { documentService } from '../services/document.service';
import { toDocumentResponse } from '../dtos/document-response.dto';
import type { DocumentListQueryDto } from '../dtos/document-query.dto';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileSizeBytes },
  fileFilter: (_req, file, cb) => {
    const allowed = allowedMimeTypes.some(
      (mime) => file.mimetype === mime || file.originalname.match(/\.(csv|xlsx|xls)$/i)
    );
    if (!allowed) {
      cb(new ValidationError(`File type not allowed: ${file.mimetype}`));
      return;
    }
    cb(null, true);
  },
});

export const uploadMiddleware = upload.single('file');

export class DocumentController {
  upload = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.file) {
      throw new ValidationError('No file uploaded. Use field name "file".');
    }

    const document = await documentService.uploadAndProcess({
      buffer: req.file.buffer,
      originalFilename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    res.status(202).apiSuccess(toDocumentResponse(document), {
      message: 'File accepted for processing',
    });
  });

  getStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const status = await documentService.getStatus(String(req.params.id));
    res.apiSuccess(status);
  });

  getById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const doc = await documentService.findById(String(req.params.id));
    res.apiSuccess(toDocumentResponse(doc));
  });

  list = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const query = (req as Request & { validatedQuery: DocumentListQueryDto }).validatedQuery;
    const result = await documentService.list(query);
    res.apiSuccess(result.items.map(toDocumentResponse), {
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  });
}

export const documentController = new DocumentController();
