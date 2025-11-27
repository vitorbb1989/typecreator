import * as fs from 'fs';
import * as yaml from 'yaml';
import { IRFlow } from '../domain/IR';
import { IRValidator } from '../validation/IRValidator';

/**
 * Classe responsável por ler o arquivo YAML, fazer o parsing
 * e validar o resultado contra o esquema da Representação Intermediária (IR).
 */
export class YamlFlowParser {
  /**
   * Lê, faz o parsing e valida o arquivo YAML.
   * @param filePath O caminho para o arquivo YAML.
   * @returns O objeto IRFlow validado.
   * @throws {Error} Se o arquivo não puder ser lido, o parsing falhar ou a validação falhar.
   */
  public static parse(filePath: string): IRFlow {
    try {
      // 1. Leitura do arquivo
      const fileContent = fs.readFileSync(filePath, 'utf8');

      // 2. Parsing do YAML para objeto JavaScript
      const rawObject = yaml.parse(fileContent);

      // 3. Validação da Representação Intermediária (IR)
      const irFlow = IRValidator.validate(rawObject);

      console.log(`[Parser] Arquivo YAML '${filePath}' lido e validado com sucesso.`);
      return irFlow;
    } catch (error) {
      console.error(`[Parser] Erro ao processar o arquivo YAML: ${filePath}`);
      throw error;
    }
  }
}
