import { Router } from 'express';
import { documentController, uploadMiddleware } from '../controllers/document.controller';
import { validateParams, validateQuery } from '../../../middlewares/validation.middleware';
import { documentIdParamSchema, documentListQuerySchema } from '../dtos/document-query.dto';

const router = Router();

router.post('/upload', uploadMiddleware, documentController.upload);
router.get('/', validateQuery(documentListQuerySchema), documentController.list);
router.get('/:id/status', validateParams(documentIdParamSchema), documentController.getStatus);
router.get('/:id', validateParams(documentIdParamSchema), documentController.getById);

export const documentRoutes = router;
