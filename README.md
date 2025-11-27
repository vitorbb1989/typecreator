# Typebot Flow Generator

Uma ferramenta de linha de comando (CLI) para gerar fluxos JSON do Typebot v6 a partir de uma Representação Intermediária (IR) simples e legível em YAML.

## Visão Geral

O `typebot-flow-generator` simplifica a criação de fluxos complexos do Typebot, permitindo que os desenvolvedores definam a lógica do chatbot em um formato YAML conciso. A ferramenta converte este YAML em um arquivo JSON compatível com o Typebot v6, pronto para ser importado.

## Arquitetura

A ferramenta segue um pipeline de processamento robusto com **validação em duas camadas**:

1.  **YAML (IR) -> Objeto JS:** O arquivo YAML é lido e convertido em um objeto JavaScript.
2.  **Validação da IR (Camada 1):** O objeto JS é validado contra o esquema Zod da Representação Intermediária (IR), garantindo que a entrada YAML está bem formada.
3.  **Geração do JSON Typebot:** O objeto IR validado é transformado na estrutura de dados complexa do Typebot v6 (blocos, arestas, grupos, variáveis).
4.  **Validação do JSON (Camada 2):** O JSON de saída é validado contra o esquema Zod do Typebot v6, garantindo que o arquivo gerado é estruturalmente válido para importação.

## Instalação

O projeto é construído em TypeScript e Node.js.

\`\`\`bash
# Clone o repositório (simulado)
# git clone ...

# Instale as dependências
pnpm install
# ou npm install
\`\`\`

## Uso

### 1. Preparar o Arquivo YAML (IR)

Crie seu fluxo usando a Representação Intermediária (IR).

**Exemplo (`examples/simple-flow.yaml`):**

\`\`\`yaml
flowName: Fluxo de Exemplo Typebot
blocks:
  - name: BoasVindas
    type: text
    content:
      text: Olá! Eu sou o assistente Manus.
  
  - name: PerguntaNome
    type: input
    content:
      text: Qual é o seu nome completo?
      variable: nome_completo

  - name: ValidarIdade
    type: condition
    content:
      condition: '{{idade}} >= 18'
    connections:
      - MaiorIdade # Conexão 0 (True)
      - MenorIdade # Conexão 1 (False)

  - name: MaiorIdade
    type: text
    content:
      text: Que ótimo, {{nome_completo}}! Você é maior de idade.
    connections:
      - Fim
\`\`\`

### 2. Executar a CLI

Use o comando `generate` para converter o arquivo YAML.

\`\`\`bash
# Sintaxe: npx ts-node src/cli/index.ts generate <inputPath> -o <outputPath>

npx ts-node src/cli/index.ts generate examples/simple-flow.yaml -o output/flow.json
\`\`\`

**Saída:**

\`\`\`
Iniciando a geração do fluxo Typebot...
  Arquivo de Entrada (YAML): /caminho/para/examples/simple-flow.yaml
  Arquivo de Saída (JSON): /caminho/para/output/flow.json
[Parser] Arquivo YAML '/caminho/para/examples/simple-flow.yaml' lido e validado com sucesso.

✅ Sucesso! O fluxo Typebot foi gerado e salvo em: /caminho/para/output/flow.json
\`\`\`

### 3. Importar no Typebot

O arquivo `output/flow.json` pode ser importado diretamente na interface do Typebot.

## Estrutura da Representação Intermediária (IR)

| Propriedade | Tipo | Descrição |
| :--- | :--- | :--- |
| `flowName` | `string` | Nome do fluxo (usado no grupo principal). |
| `blocks` | `IRBlock[]` | Array de blocos que compõem o fluxo. |

### Estrutura do Bloco (IRBlock)

| Propriedade | Tipo | Descrição |
| :--- | :--- | :--- |
| `name` | `string` | Nome único do bloco (usado para referências). |
| `type` | `string` | Tipo do bloco (`text`, `input`, `condition`, `redirect`, `variable`, `http`). |
| `content` | `object` | Conteúdo específico do bloco (varia por `type`). |
| `connections` | `string[]` | Lista de `name`s de blocos de destino. |

### Mapeamento de Tipos de Bloco

| IR Type | Typebot Block | Content (IR) | Conexões |
| :--- | :--- | :--- | :--- |
| `text` | Text | `text: string` | Sequencial (implícita) ou explícita. |
| `input` | Text Input | `text: string`, `variable: string` | Sequencial (implícita). |
| `condition` | Condition | `condition: string` | Explícita (índice 0 = True, 1 = False). |
| `redirect` | Redirect | `targetId: string` | Explícita (apenas um destino). |
| `variable` | Set Variable | `setVariable: string`, `setValue: string` | Sequencial (implícita). |
| `http` | Webhook | `url: string`, `method: string`, `responseMapping: string[]` | Sequencial (implícita). |
