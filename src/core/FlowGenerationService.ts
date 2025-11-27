import { FormFlowValidator } from '../validation/FormFlowValidator';
import { FormToIRMapper } from './FormToIRMapper';
import { IRValidator } from '../validation/IRValidator';
import { TypebotV6JsonGenerator } from './TypebotV6JsonGenerator';
import { TypebotJsonValidator } from '../validation/TypebotJsonValidator';

/**
 * Façade de alto nível para gerar um Typebot JSON a partir de um FormFlow (Form JSON).
 * Encapsula todo o pipeline de geração:
 * FormFlow (validação) -> IRFlow (mapeamento) -> IRFlow (validação) -> Typebot JSON (geração) -> Typebot JSON (validação)
 */
export class FlowGenerationService {
  /**
   * Gera um Typebot JSON a partir de um objeto FormFlow.
   * @param data O objeto FormFlow (Form JSON) a ser processado.
   * @returns O objeto JSON do Typebot v6 validado.
   */
  public static generateFromForm(data: unknown): unknown {
    // 1. Validação do FormFlow
    const formFlow = FormFlowValidator.validate(data);

    // 2. Mapeamento para IRFlow
    const irFlow = FormToIRMapper.map(formFlow);

    // 3. Validação do IRFlow (garante que o mapeamento está correto)
    const validIrFlow = IRValidator.validate(irFlow);

    // 4. Geração do Typebot JSON
    // Assumimos que TypebotV6JsonGenerator.generate aceita o IRFlow validado
    const generator = new TypebotV6JsonGenerator(validIrFlow);
    const typebotJson = generator.generate();

    // 5. Validação do Typebot JSON final
    const validTypebotJson = TypebotJsonValidator.validate(typebotJson);

    return validTypebotJson;
  }
}
