import { nanoid } from 'nanoid';
import {
  FormFlow,
  FormStep,
  FormMessageStep,
  FormQuestionStep,
  FormChoiceStep,
  FormEndStep,
} from '../domain/FormFlow';
import { IRFlow, IRBlock, IRBlockType, IRBlockContent } from '../domain/IR';

/**
 * Mapeador responsável por traduzir um FormFlow (fluxo linear de formulário)
 * para um IRFlow (Representação Intermediária) compatível com o motor de geração.
 *
 * O mapeamento é estritamente linear (MVP).
 */
export class FormToIRMapper {
  /**
   * Mapeia um FormFlow para um IRFlow.
   * @param formFlow O objeto FormFlow a ser mapeado.
   * @returns O objeto IRFlow resultante.
   */
  public static map(formFlow: FormFlow): IRFlow {
    const mainGroupId = nanoid();
    const blocks: IRBlock[] = [];
    const stepBlocks: { step: FormStep; block: IRBlock }[] = [];

    // 1. Criar o bloco de início (start)
    const startBlockId = nanoid();
    const startBlockName = 'start';
    const firstStepBlockId = nanoid(); // ID temporário, será atualizado no loop

    const startBlock: IRBlock = {
      id: startBlockId,
      name: startBlockName,
      type: 'start' as IRBlockType,
      content: {
        // O bloco start não tem conteúdo relevante para o Typebot, mas é necessário para a IR.
      },
      connections: [], // Conexão será adicionada após o loop
    };
    blocks.push(startBlock);

    // 2. Mapear cada step para um bloco IR
    formFlow.steps.forEach((step, index) => {
      const blockId = index === 0 ? firstStepBlockId : nanoid();
      const blockName = `${step.type}-${index + 1}`;
      let blockType: IRBlockType;
      let content: IRBlockContent = {};

      switch (step.type) {
        case 'message':
          const messageStep = step as FormMessageStep;
          blockType = 'text';
          content = {
            text: messageStep.text,
          };
          break;

        case 'question':
          const questionStep = step as FormQuestionStep;
          blockType = 'input';
          content = {
            text: questionStep.text,
            variable: questionStep.variable,
            inputType: questionStep.style, // Usando inputType para armazenar o 'style'
          };
          break;

        case 'choice':
          const choiceStep = step as FormChoiceStep;
          blockType = 'input'; // Mapeado como 'input' no MVP linear
          content = {
            text: choiceStep.text,
            variable: choiceStep.variable,
            inputType: 'choice', // Tipo especial para indicar múltipla escolha
            options: choiceStep.options, // Usando o campo 'options' adicionado à IR
          };
          break;

        case 'end':
          // O step 'end' é mapeado como o fim da cadeia de conexões.
          // Não é necessário criar um bloco IR extra, apenas garantir que o bloco anterior
          // não tenha conexão, ou que a conexão aponte para um bloco final (que o TypebotV6JsonGenerator deve tratar).
          // Para o MVP, vamos apenas garantir que o bloco anterior não aponte para nada.
          return;

        default:
          // O tipo 'step' é 'never' aqui, mas forçamos o cast para FormStep para acessar 'type'
          // apenas para fins de mensagem de erro, garantindo que o switch é exaustivo.
          throw new Error(`Tipo de step desconhecido: ${(step as FormStep).type}`);
      }

      const newBlock: IRBlock = {
        id: blockId,
        name: blockName,
        type: blockType,
        content: content,
        connections: [], // Conexão será adicionada após o loop
      };

      blocks.push(newBlock);
      stepBlocks.push({ step, block: newBlock });
    });

    // 3. Conectar os blocos sequencialmente
    for (let i = 0; i < stepBlocks.length; i++) {
      const currentBlock = stepBlocks[i].block;
      const nextBlock = stepBlocks[i + 1]?.block;

      if (i === 0) {
        // Conectar o bloco 'start' ao primeiro bloco real
        startBlock.connections = [currentBlock.id!];
      }

      if (nextBlock) {
        // Conectar o bloco atual ao próximo
        currentBlock.connections = [nextBlock.id!];
      } else {
        // Último bloco (ou o bloco anterior ao 'end' step) não tem conexão.
        // O TypebotV6JsonGenerator deve tratar isso como o fim do fluxo.
        currentBlock.connections = [];
      }
    }

    // 4. Construir o IRFlow final
    const irFlow: IRFlow = {
      flowName: formFlow.flowName,
      blocks: blocks,
      // O TypebotV6JsonGenerator espera que o IRFlow tenha o bloco 'start'
      startBlockName: startBlock.name,
    } as IRFlow; // Cast para incluir campos que podem ser usados pelo gerador

    return irFlow;
  }
}
