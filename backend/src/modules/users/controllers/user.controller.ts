import type { Request, Response } from 'express';
import { asyncHandler } from '../../../utils/async-handler.util';
import { userService } from '../services/user.service';
import { toUserResponse } from '../dtos/user-response.dto';
import type { UserListQueryDto } from '../dtos/user.dto';

export class UserController {
  create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await userService.create(req.body);
    res.status(201).apiSuccess(toUserResponse(user), { message: 'User created' });
  });

  list = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const query = (req as Request & { validatedQuery: UserListQueryDto }).validatedQuery;
    const result = await userService.list(query);
    res.apiSuccess(result.items.map(toUserResponse), {
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  });

  getById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await userService.findById(String(req.params.id));
    res.apiSuccess(toUserResponse(user));
  });

  update = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await userService.update(String(req.params.id), req.body);
    res.apiSuccess(toUserResponse(user), { message: 'User updated' });
  });

  softDelete = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await userService.softDelete(String(req.params.id));
    res.apiSuccess(toUserResponse(user), { message: 'User deleted' });
  });

  deactivate = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await userService.deactivate(String(req.params.id));
    res.apiSuccess(toUserResponse(user), { message: 'User deactivated' });
  });

  activate = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await userService.activate(String(req.params.id));
    res.apiSuccess(toUserResponse(user), { message: 'User activated' });
  });
}

export const userController = new UserController();
