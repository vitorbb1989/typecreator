import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { YamlFlowParser } from '../core/YamlFlowParser';
import { TypebotV6JsonGenerator } from '../core/TypebotV6JsonGenerator';

const program = new Command();

program
  .version('1.0.0')
  .name('typebot-flow-generator')
  .description('CLI para converter um fluxo Typebot de YAML (IR) para JSON (Typebot v6).');

program
  .command('generate')
  .description('Gera o arquivo JSON do Typebot a partir de um arquivo YAML.')
  .argument('<inputPath>', 'Caminho para o arquivo YAML de entrada.')
  .option('-o, --output <outputPath>', 'Caminho para o arquivo JSON de saída.', 'output.json')
  .action(async (inputPath, options) => {
    const { output } = options;
    const fullInputPath = path.resolve(inputPath);
    const fullOutputPath = path.resolve(output);

    console.log(`\nIniciando a geração do fluxo Typebot...`);
    console.log(`  Arquivo de Entrada (YAML): ${fullInputPath}`);
    console.log(`  Arquivo de Saída (JSON): ${fullOutputPath}`);

    try {
      // 1. Parsing e Validação da IR (Primeira Camada)
      const irFlow = YamlFlowParser.parse(fullInputPath);

      // 2. Geração do JSON do Typebot
      const generator = new TypebotV6JsonGenerator(irFlow);
      const typebotJson = generator.generate(); // Inclui a Segunda Camada de Validação

      // 3. Escrita do arquivo JSON de saída
      fs.writeFileSync(fullOutputPath, JSON.stringify(typebotJson, null, 2));

      console.log(`\n✅ Sucesso! O fluxo Typebot foi gerado e salvo em: ${fullOutputPath}`);
    } catch (error) {
      console.error('\n❌ Erro Crítico durante o processamento:');
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error(error);
      }
      process.exit(1);
    }
  });

program.parse(process.argv);
