import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { validateBody, validateParams, validateQuery } from '../../../middlewares/validation.middleware';
import {
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
  userListQuerySchema,
} from '../dtos/user.dto';

const router = Router();

router.get('/', validateQuery(userListQuerySchema), userController.list);
router.post('/', validateBody(createUserSchema), userController.create);
router.get('/:id', validateParams(userIdParamSchema), userController.getById);
router.put('/:id', validateParams(userIdParamSchema), validateBody(updateUserSchema), userController.update);
router.patch('/:id/deactivate', validateParams(userIdParamSchema), userController.deactivate);
router.patch('/:id/activate', validateParams(userIdParamSchema), userController.activate);
router.delete('/:id', validateParams(userIdParamSchema), userController.softDelete);

export const userRoutes = router;
