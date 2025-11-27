import { z } from 'zod';

// --- Zod Schemas para o JSON do Typebot v6 ---

// 1. Tipos de Bloco do Typebot (Simplificado)
export const TypebotBlockTypeSchema = z.enum([
  'start',
  'text',
  'input',
  'condition',
  'redirect',
  'variable',
  'http',
]);

// 2. Schema para as Configurações de um Bloco (BlockSettings)
// O Typebot usa um objeto 'options' dentro de 'settings' para a maioria das configurações.
export const BlockSettingsSchema = z.object({
  options: z.record(z.string(), z.any()).optional(),
  // Outras configurações de bloco (e.g., position, size)
  isLocked: z.boolean().optional(),
  // ...
}).passthrough(); // Permite campos adicionais que não estamos definindo explicitamente

// 3. Schema para o Conteúdo Específico de um Bloco (BlockContent)
// O conteúdo é o payload principal do bloco.
export const BlockContentSchema = z.object({
  // Para 'text': Array de objetos de conteúdo (e.g., { type: 'text', content: 'Olá' })
  items: z.array(z.any()).optional(),
  // Para 'input': Configurações de input (e.g., variableId, options)
  variableId: z.string().optional(),
  // Para 'condition': Expressão da condição
  expression: z.string().optional(),
  // Para 'redirect': ID do bloco de destino
  blockId: z.string().optional(),
  // Para 'variable': Lista de operações de variável
  operations: z.array(z.any()).optional(),
  // Para 'http': Configurações da requisição (url, method, body, headers, etc.)
  url: z.string().optional(),
  method: z.string().optional(),
  body: z.any().optional(),
  mappings: z.array(z.any()).optional(),
}).passthrough();

// 4. Schema para um Bloco Individual (TypebotBlock)
export const TypebotBlockSchema = z.object({
  id: z.string(),
  type: TypebotBlockTypeSchema,
  graphId: z.string(), // ID do grupo ao qual pertence
  outgoingEdgeIds: z.array(z.string()),
  incomingEdgeIds: z.array(z.string()),
  content: BlockContentSchema.optional(),
  settings: BlockSettingsSchema.optional(),
  // Posição no canvas (simplificada)
  x: z.number(),
  y: z.number(),
}).passthrough();

// 5. Schema para uma Conexão (TypebotEdge)
export const TypebotEdgeSchema = z.object({
  id: z.string(),
  source: z.string(), // ID do bloco de origem
  target: z.string(), // ID do bloco de destino
  sourceHandle: z.string().optional(), // Porta de saída (e.g., '0', 'success', 'fail')
  targetHandle: z.string().optional(),
}).passthrough();

// 6. Schema para um Grupo (TypebotGroup)
export const TypebotGroupSchema = z.object({
  id: z.string(),
  title: z.string(),
  // Outras propriedades do grupo (e.g., position, isCollapsed)
}).passthrough();

// 7. Schema para o Fluxo Completo (TypebotV6Flow)
export const TypebotV6FlowSchema = z.object({
  groups: z.array(TypebotGroupSchema),
  blocks: z.array(TypebotBlockSchema),
  edges: z.array(TypebotEdgeSchema),
  // Outras propriedades do fluxo (e.g., variables, settings)
  variables: z.array(z.any()).optional(),
  settings: z.record(z.string(), z.any()).optional(),
}).passthrough();

// --- Tipos TypeScript Inferidos ---

export type TypebotBlockType = z.infer<typeof TypebotBlockTypeSchema>;
export type BlockSettings = z.infer<typeof BlockSettingsSchema>;
export type BlockContent = z.infer<typeof BlockContentSchema>;
export type TypebotBlock = z.infer<typeof TypebotBlockSchema>;
export type TypebotEdge = z.infer<typeof TypebotEdgeSchema>;
export type TypebotGroup = z.infer<typeof TypebotGroupSchema>;
export type TypebotV6Flow = z.infer<typeof TypebotV6FlowSchema>;
