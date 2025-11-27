import { Request, Response } from 'express';
import { FlowGenerationService } from '../../../core/FlowGenerationService';
import { ZodError } from 'zod';

export class GenerateFromFormController {
  static handle(req: Request, res: Response) {
    try {
      const result = FlowGenerationService.generateFromForm(req.body);
      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof ZodError) {
        return res.status(400).json({
          error: 'Erro de validação do FormFlow',
          issues: err.issues,
        });
      }

      console.error('[GEN-FORM ERROR]', err);
      return res.status(500).json({
        error: 'Erro interno ao gerar fluxo Typebot',
        details: err.message ?? String(err),
      });
    }
  }
}
