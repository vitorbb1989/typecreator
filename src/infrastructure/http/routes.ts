import { Express } from 'express';
import { GenerateFromFormController } from './controllers/GenerateFromFormController';

export function registerRoutes(app: Express) {
  app.post('/generate-from-form', GenerateFromFormController.handle);
}
