// src/utils/variableExtractor.ts
// Extrai variáveis no formato {{variavel}} a partir de textos e IRFlow.

import { IRFlow } from '../domain/TypebotV6';

export const VARIABLE_REGEX = /\{\{([a-zA-Z0-9._-]+)\}\}/g;

export function extractVariablesFromText(text: string): string[] {
  const vars = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = VARIABLE_REGEX.exec(text)) !== null) {
    const name = match[1].trim();
    if (name) vars.add(name);
  }
  return Array.from(vars);
}

export function extractVariablesFromIRFlow(ir: IRFlow): string[] {
  const vars = new Set<string>();

  for (const block of ir.blocks) {
    if (block.content.text) {
      for (const v of extractVariablesFromText(block.content.text)) {
        vars.add(v);
      }
    }
    if (block.content.variable) {
      vars.add(block.content.variable);
    }
    if (block.content.options) {
      for (const opt of block.content.options) {
        if (opt.label) {
          for (const v of extractVariablesFromText(opt.label)) {
            vars.add(v);
          }
        }
      }
    }
  }

  return Array.from(vars);
}
