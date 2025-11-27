// src/utils/richTextConverter.ts
// Converte texto simples com {{variavel}} em RichTextNode[] compatível.

import { RichTextNode } from '../domain/TypebotV6';
import { VARIABLE_REGEX } from './variableExtractor';

export function textToRichText(text: string): RichTextNode[] {
  const children: RichTextNode[] = [];

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = VARIABLE_REGEX.exec(text)) !== null) {
    const matchStart = match.index;
    const matchEnd = match.index + match[0].length;

    // Texto antes da variável
    if (matchStart > lastIndex) {
      const raw = text.slice(lastIndex, matchStart);
      if (raw) {
        children.push({
          type: 'text',
          text: raw,
        });
      }
    }

    const variableName = match[1].trim();
    if (variableName) {
      children.push({
        type: 'inline-variable',
        name: variableName,
      });
    }

    lastIndex = matchEnd;
  }

  // Sufixo final
  if (lastIndex < text.length) {
    const raw = text.slice(lastIndex);
    if (raw) {
      children.push({
        type: 'text',
        text: raw,
      });
    }
  }

  // Tudo sempre dentro de um parágrafo
  return [
    {
      type: 'paragraph',
      children,
    },
  ];
}
