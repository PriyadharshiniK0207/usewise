import { Request, Response, NextFunction } from 'express';
import * as itemService from '../services/item.service';
import { ItemCategory, ItemStatus } from '../constants/item';

export async function getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const today = typeof req.query.today === 'string' ? req.query.today : undefined;
    const limit = Number(req.query.limit ?? 10);
    const dashboard = await itemService.getDashboard(req.user!.id, { today, limit });
    res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    next(error);
  }
}

export async function listItems(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await itemService.listItems(req.user!.id, {
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      category: req.query.category as ItemCategory | undefined,
      status: req.query.status as ItemStatus | undefined,
      sortBy: (req.query.sortBy as 'expiryDate' | 'name' | 'price' | 'createdAt') ?? 'expiryDate',
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') ?? 'asc',
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 50),
      today: typeof req.query.today === 'string' ? req.query.today : undefined
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function createItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await itemService.createItem(req.user!.id, req.body);
    res.status(201).json({ success: true, data: { item } });
  } catch (error) {
    next(error);
  }
}

export async function getItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const today = typeof req.query.today === 'string' ? req.query.today : undefined;
    const item = await itemService.getItemById(req.user!.id, req.params.id, today);
    res.status(200).json({ success: true, data: { item } });
  } catch (error) {
    next(error);
  }
}

export async function updateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await itemService.updateItem(req.user!.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: { item } });
  } catch (error) {
    next(error);
  }
}

export async function deleteItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await itemService.deleteItem(req.user!.id, req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function renewItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await itemService.renewItem(req.user!.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: { item } });
  } catch (error) {
    next(error);
  }
}

export async function getItemHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const history = await itemService.getItemHistory(req.user!.id, req.params.id);
    res.status(200).json({ success: true, data: { history } });
  } catch (error) {
    next(error);
  }
}

export async function toggleItemUsed(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const today = typeof req.body?.today === 'string' ? req.body.today : undefined;
    const item = await itemService.markItemUsed(req.user!.id, req.params.id, today);
    res.status(200).json({ success: true, data: { item } });
  } catch (error) {
    next(error);
  }
}
