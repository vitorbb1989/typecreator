import { TypebotV6FlowSchema, TypebotV6Flow } from '../domain/TypebotV6';
import { z } from 'zod';

/**
 * Validador do JSON de Fluxo do Typebot v6 usando Zod.
 * Garante que o JSON gerado está em conformidade com o esquema TypebotV6FlowSchema.
 */
export class TypebotJsonValidator {
  /**
   * Valida o objeto de fluxo Typebot v6.
   * @param data O objeto JavaScript a ser validado.
   * @returns O objeto TypebotV6Flow validado.
   * @throws {z.ZodError} Se a validação falhar.
   */
  public static validate(data: unknown): TypebotV6Flow {
    try {
      return TypebotV6FlowSchema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Erro de Validação do JSON de Saída do Typebot v6:');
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
