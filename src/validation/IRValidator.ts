import { IRFlowSchema, IRFlow } from '../domain/IR';
import { z } from 'zod';

/**
 * Validador da Representação Intermediária (IR) usando Zod.
 * Garante que o objeto JavaScript (resultado do parsing do YAML)
 * está em conformidade com o esquema IRFlowSchema.
 */
export class IRValidator {
  /**
   * Valida o objeto de fluxo IR.
   * @param data O objeto JavaScript a ser validado.
   * @returns O objeto IRFlow validado.
   * @throws {z.ZodError} Se a validação falhar.
   */
  public static validate(data: unknown): IRFlow {
    try {
      return IRFlowSchema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Erro de Validação da Representação Intermediária (IR):');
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
