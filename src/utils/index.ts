import { customAlphabet } from 'nanoid';

// Gerador de IDs curtos, similar ao que o Typebot usa (e.g., 10 caracteres alfanuméricos)
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 10);

/**
 * Gera um ID único e curto para blocos, grupos e arestas do Typebot.
 * @returns Um ID único de 10 caracteres.
 */
export function generateUniqueId(): string {
  return nanoid();
}

/**
 * Converte uma string de texto em um formato de conteúdo de bloco de texto do Typebot.
 * @param text O texto a ser formatado.
 * @returns Um array de objetos de conteúdo.
 */
export function textToTypebotContent(text: string): any[] {
  // O Typebot usa um formato de array de objetos para o conteúdo de texto.
  // Exemplo: [{ type: 'text', content: 'Olá, mundo!' }]
  return [
    {
      type: 'text',
      content: text,
    },
  ];
}
