import { FormFlowSchema, FormFlow } from '../domain/FormFlow';
import { z } from 'zod';

/**
 * Validador do FormFlow (Form JSON) usando Zod.
 * Garante que o objeto JavaScript está em conformidade com o esquema FormFlowSchema.
 * Segue o padrão de tratamento de erros do IRValidator.
 */
export class FormFlowValidator {
  /**
   * Valida o objeto de fluxo FormFlow.
   * @param data O objeto JavaScript a ser validado.
   * @returns O objeto FormFlow validado.
   * @throws {z.ZodError} Se a validação falhar.
   */
  public static validate(data: unknown): FormFlow {
    try {
      return FormFlowSchema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Erro de Validação do FormFlow:');
        // Formata o erro para uma saída mais legível
        const formattedErrors = error.issues.map((err: z.ZodIssue) => ({
          path: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));
        console.error(JSON.stringify(formattedErrors, null, 2));
      }
      throw error;
    }
  }
}
