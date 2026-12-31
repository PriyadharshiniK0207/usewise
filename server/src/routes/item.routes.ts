import express, { Router } from 'express';
import * as itemController from '../controllers/item.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createItemSchema,
  dashboardQuerySchema,
  itemIdParamSchema,
  listItemsQuerySchema,
  renewItemSchema,
  updateItemSchema
} from '../schemas/item.schema';

const router = Router();

// Allow up to 1 MB on item endpoints for optional compressed base64 photos
router.use(express.json({ limit: '1mb' }));
router.use(requireAuth);

router.get('/dashboard', validate(dashboardQuerySchema), itemController.getDashboard);
router.get('/', validate(listItemsQuerySchema), itemController.listItems);
router.post('/', validate(createItemSchema), itemController.createItem);
router.get('/:id', validate(itemIdParamSchema), itemController.getItem);
router.patch('/:id', validate(updateItemSchema), itemController.updateItem);
router.delete('/:id', validate(itemIdParamSchema), itemController.deleteItem);
router.post('/:id/renew', validate(renewItemSchema), itemController.renewItem);
router.post('/:id/use', validate(itemIdParamSchema), itemController.toggleItemUsed);
router.get('/:id/history', validate(itemIdParamSchema), itemController.getItemHistory);

export default router;
