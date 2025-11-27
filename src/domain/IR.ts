import { z } from 'zod';

// --- Zod Schemas para a Representação Intermediária (IR) ---

// 1. Tipos de Bloco Suportados na IR
export const IRBlockTypeSchema = z.enum([
  'start',
  'text',
  'input',
  'condition',
  'redirect',
  'variable',
  'http',
]);

// 2. Schema para o Conteúdo de um Bloco (IRBlockContent)
// O conteúdo é flexível e depende do tipo de bloco.
export const IRBlockContentSchema = z.object({
  // Para 'text': O texto da mensagem.
  text: z.string().optional(),
  // Para 'input': O nome da variável onde a resposta será salva.
  variable: z.string().optional(),
  // Para 'input' (opcional): Tipo de entrada (e.g., 'text', 'number', 'email').
  inputType: z.string().optional(),
  // Para 'condition': A expressão da condição (e.g., '{{nome}} == "Manus"').
  condition: z.string().optional(),
  // Para 'redirect': O ID do bloco de destino.
  targetId: z.string().optional(),
  // Para 'variable': A variável a ser definida e seu valor.
  setVariable: z.string().optional(),
  setValue: z.string().optional(),
  // Para 'http': URL da requisição.
  url: z.string().optional(),
  // Para 'http': Método da requisição (e.g., 'GET', 'POST').
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE']).optional(),
  // Para 'http': Corpo da requisição (JSON string ou objeto).
  body: z.any().optional(),
  // Para 'http': Mapeamento de resposta (e.g., 'response.data.name -> {{nome_api}}').
  // Para 'input' (tipo 'choice'): Lista de opções de múltipla escolha.
  options: z.array(z.string()).optional(),
  responseMapping: z.array(z.string()).optional(),
});

// 3. Schema para um Bloco Individual (IRBlock)
export const IRBlockSchema = z.object({
  // O ID é opcional no YAML de entrada, mas será gerado.
  id: z.string().optional(),
  // O nome do bloco (usado para referências e debug).
  name: z.string(),
  // O tipo de bloco.
  type: IRBlockTypeSchema,
  // O conteúdo específico do bloco.
  content: IRBlockContentSchema,
  // A lista de IDs de blocos que este bloco se conecta.
  connections: z.array(z.string()).optional(),
});

// 4. Schema para o Fluxo Completo (IRFlow)
export const IRFlowSchema = z.object({
  // O nome do fluxo.
  flowName: z.string(),
  // A lista de blocos que compõem o fluxo.
  blocks: z.array(IRBlockSchema),
});

// --- Tipos TypeScript Inferidos ---

export type IRBlockType = z.infer<typeof IRBlockTypeSchema>;
export type IRBlockContent = z.infer<typeof IRBlockContentSchema>;
export type IRBlock = z.infer<typeof IRBlockSchema>;
export type IRFlow = z.infer<typeof IRFlowSchema>;
