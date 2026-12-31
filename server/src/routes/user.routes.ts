import express, { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  changePasswordSchema,
  deleteAccountSchema,
  updateProfileSchema
} from '../schemas/user.schema';

const router = Router();

router.use(express.json({ limit: '100kb' }));
router.use(requireAuth);

router.get('/me', userController.getMe);
router.patch('/me', validate(updateProfileSchema), userController.updateMe);
router.patch('/me/password', validate(changePasswordSchema), userController.changePassword);
router.delete('/me', validate(deleteAccountSchema), userController.deleteMe);

export default router;
