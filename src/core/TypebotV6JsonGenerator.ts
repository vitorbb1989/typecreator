import { IRFlow, IRBlock, IRBlockType } from '../domain/IR';
import {
  TypebotV6Flow,
  TypebotBlock,
  TypebotEdge,
  TypebotGroup,
  TypebotBlockType,
} from '../domain/TypebotV6';
import { TypebotJsonValidator } from '../validation/TypebotJsonValidator';
import { generateUniqueId, textToTypebotContent } from '../utils';

/**
 * Classe responsável por converter a Representação Intermediária (IR)
 * em um objeto de fluxo JSON do Typebot v6.
 */
export class TypebotV6JsonGenerator {
  private irFlow: IRFlow;
  private blockMap: Map<string, TypebotBlock> = new Map();
  private blockIdMap: Map<string, string> = new Map(); // Mapeia IR.name para Typebot.id
  private blocks: TypebotBlock[] = [];
  private edges: TypebotEdge[] = [];
  private groups: TypebotGroup[] = [];
  private variables: any[] = [];
  private currentX = 0;
  private currentY = 0;
  private readonly stepY = 150;
  private readonly stepX = 300;

  constructor(irFlow: IRFlow) {
    this.irFlow = irFlow;
  }

  /**
   * Converte o fluxo IR para o formato Typebot v6.
   * @returns O objeto TypebotV6Flow validado.
   */
  public generate(): TypebotV6Flow {
    const mainGroupId = generateUniqueId();
    this.initializeFlow(mainGroupId);
    this.processBlocks(mainGroupId);
    this.createEdges();

    const finalFlow: TypebotV6Flow = {
      groups: this.groups,
      blocks: this.blocks,
      edges: this.edges,
      variables: this.variables,
      settings: {
        // Configurações padrão mínimas
        general: {
          typingEmulation: true,
          typingEmulationDelay: 50,
        },
      },
    };

    // Segunda camada de validação
    return TypebotJsonValidator.validate(finalFlow);
  }

  /**
   * Inicializa o fluxo com o grupo principal e o bloco 'start'.
   * @param mainGroupId O ID do grupo principal.
   */
  private initializeFlow(mainGroupId: string): void {
    // 1. Criar o Grupo Principal
    this.groups.push({
      id: mainGroupId,
      title: this.irFlow.flowName,
      x: 0,
      y: 0,
      isCollapsed: false,
    });

    // 2. Criar o Bloco 'start'
    const startBlockId = generateUniqueId();
    const startBlock: TypebotBlock = {
      id: startBlockId,
      type: 'start' as TypebotBlockType,
      graphId: mainGroupId,
      outgoingEdgeIds: [],
      incomingEdgeIds: [],
      x: this.currentX,
      y: this.currentY,
      content: {},
      settings: {},
    };
    this.blocks.push(startBlock);
    this.blockIdMap.set('start', startBlockId); // O primeiro bloco é sempre o 'start'
    this.currentY += this.stepY;
  }

  /**
   * Processa todos os blocos da IR, convertendo-os para blocos Typebot.
   * @param mainGroupId O ID do grupo principal.
   */
  private processBlocks(mainGroupId: string): void {
    let previousBlockId = this.blockIdMap.get('start')!;

    for (const irBlock of this.irFlow.blocks) {
      const typebotBlock = this.convertBlock(irBlock, mainGroupId);
      this.blocks.push(typebotBlock);
      this.blockIdMap.set(irBlock.name, typebotBlock.id);
      this.blockMap.set(typebotBlock.id, typebotBlock);

      // Conecta o bloco anterior ao bloco atual, a menos que seja um bloco de controle (condition, redirect)
      if (irBlock.type !== 'condition' && irBlock.type !== 'redirect') {
        this.createImplicitEdge(previousBlockId, typebotBlock.id);
      }

      previousBlockId = typebotBlock.id;
      this.currentY += this.stepY;
    }
  }

  /**
   * Converte um bloco IR para um bloco Typebot.
   * @param irBlock O bloco IR.
   * @param graphId O ID do grupo.
   * @returns O bloco Typebot.
   */
  private convertBlock(irBlock: IRBlock, graphId: string): TypebotBlock {
    const blockId = generateUniqueId();
    const typebotBlock: TypebotBlock = {
      id: blockId,
      type: irBlock.type as TypebotBlockType,
      graphId: graphId,
      outgoingEdgeIds: [],
      incomingEdgeIds: [],
      x: this.currentX,
      y: this.currentY,
      content: {},
      settings: {
        options: {
          // Nome do bloco para debug
          title: irBlock.name,
        },
      },
    };

    // Mapeamento de conteúdo específico por tipo de bloco
    switch (irBlock.type) {
      case 'text':
        typebotBlock.content = {
          items: textToTypebotContent(irBlock.content.text || 'Mensagem de texto vazia'),
        };
        break;
      case 'input':
        if (!irBlock.content.variable) {
          throw new Error(`Bloco 'input' '${irBlock.name}' requer a propriedade 'variable'.`);
        }
        // O Typebot usa um ID de variável, mas para simplificar, vamos usar o nome da variável como ID
        const variableId = irBlock.content.variable;
        typebotBlock.content = {
          variableId: variableId,
          // Mapeamento de tipo de input (simplificado)
          items: [
            {
              type: 'textInput', // Tipo padrão
              options: {
                variableId: variableId,
                placeholder: 'Digite sua resposta...',
              },
            },
          ],
        };
        // Adiciona a variável ao fluxo
        this.addVariable(variableId);
        break;
      case 'condition':
        if (!irBlock.content.condition) {
          throw new Error(`Bloco 'condition' '${irBlock.name}' requer a propriedade 'condition'.`);
        }
        typebotBlock.content = {
          expression: irBlock.content.condition,
        };
        // Move o bloco de condição para a direita para visualização
        typebotBlock.x += this.stepX / 2;
        break;
      case 'redirect':
        if (!irBlock.content.targetId) {
          throw new Error(`Bloco 'redirect' '${irBlock.name}' requer a propriedade 'targetId'.`);
        }
        // O Typebot usa um ID de bloco para redirecionamento, que será resolvido em createEdges
        typebotBlock.content = {
          blockId: irBlock.content.targetId,
        };
        break;
      case 'variable':
        if (!irBlock.content.setVariable || !irBlock.content.setValue) {
          throw new Error(`Bloco 'variable' '${irBlock.name}' requer 'setVariable' e 'setValue'.`);
        }
        this.addVariable(irBlock.content.setVariable);
        typebotBlock.content = {
          operations: [
            {
              variableId: irBlock.content.setVariable,
              value: irBlock.content.setValue,
              operation: 'set', // Operação padrão
            },
          ],
        };
        break;
      case 'http':
        if (!irBlock.content.url || !irBlock.content.method) {
          throw new Error(`Bloco 'http' '${irBlock.name}' requer 'url' e 'method'.`);
        }
        typebotBlock.content = {
          url: irBlock.content.url,
          method: irBlock.content.method,
          body: irBlock.content.body,
          // Mapeamento de resposta é complexo, vamos simplificar para um mapeamento básico
          mappings: irBlock.content.responseMapping?.map(mapping => {
            const [source, target] = mapping.split(' -> ').map(s => s.trim());
            if (!source || !target) return null;
            this.addVariable(target.replace(/^{{/g, '').replace(/}}$/g, ''));
            return {
              path: source,
              variableId: target.replace(/^{{/g, '').replace(/}}$/g, ''),
            };
          }).filter(m => m !== null),
        };
        break;
      default:
        // Se o tipo de bloco for desconhecido, ele será validado pelo Zod, mas por segurança
        console.warn(`Tipo de bloco IR não suportado: ${irBlock.type}`);
        break;
    }

    return typebotBlock;
  }

  /**
   * Cria as arestas (edges) entre os blocos.
   */
  private createEdges(): void {
    // Mapeia as conexões explícitas e implícitas
    this.irFlow.blocks.forEach(irBlock => {
      const sourceBlockId = this.blockIdMap.get(irBlock.name);
      if (!sourceBlockId) return;

      // Conexões explícitas (e.g., condition, redirect)
      if (irBlock.connections && irBlock.connections.length > 0) {
        irBlock.connections.forEach((targetName, index) => {
          const targetBlockId = this.blockIdMap.get(targetName);
          if (!targetBlockId) {
            console.warn(`Conexão inválida: Bloco '${irBlock.name}' tenta se conectar a um bloco não existente: '${targetName}'.`);
            return;
          }

          // Para blocos de condição, a porta de saída é 'success' (0) ou 'fail' (1)
          const sourceHandle = irBlock.type === 'condition' ? String(index) : '0';

          this.createEdge(sourceBlockId, targetBlockId, sourceHandle);
        });
      }
    });
  }

  /**
   * Cria uma aresta implícita (conexão sequencial).
   * @param sourceBlockId ID do bloco de origem.
   * @param targetBlockId ID do bloco de destino.
   */
  private createImplicitEdge(sourceBlockId: string, targetBlockId: string): void {
    this.createEdge(sourceBlockId, targetBlockId, '0'); // Porta de saída padrão '0'
  }

  /**
   * Cria e registra uma aresta (edge) no fluxo.
   * @param sourceBlockId ID do bloco de origem.
   * @param targetBlockId ID do bloco de destino.
   * @param sourceHandle Porta de saída (e.g., '0', 'success', 'fail').
   */
  private createEdge(sourceBlockId: string, targetBlockId: string, sourceHandle: string): void {
    const edgeId = generateUniqueId();
    const edge: TypebotEdge = {
      id: edgeId,
      source: sourceBlockId,
      target: targetBlockId,
      sourceHandle: sourceHandle,
    };
    this.edges.push(edge);

    // Atualiza os blocos para incluir as referências de arestas
    const sourceBlock = this.blockMap.get(sourceBlockId);
    const targetBlock = this.blockMap.get(targetBlockId);

    if (sourceBlock) {
      sourceBlock.outgoingEdgeIds.push(edgeId);
    }
    if (targetBlock) {
      targetBlock.incomingEdgeIds.push(edgeId);
    }
  }

  /**
   * Adiciona uma variável ao array de variáveis do fluxo, se ainda não existir.
   * @param name O nome da variável.
   */
  private addVariable(name: string): void {
    if (!this.variables.some(v => v.name === name)) {
      this.variables.push({
        id: name, // Simplificando: usando o nome como ID
        name: name,
        isSecret: false,
        type: 'string', // Tipo padrão
      });
    }
  }
}
