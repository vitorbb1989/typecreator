# Typecreator Frontend (MVP)

Este diretório contém o frontend em React + TypeScript para o Typecreator,
usando Vite como bundler.

## Como rodar localmente

```bash
cd frontend
pnpm install    # ou npm install / yarn
pnpm dev        # ou npm run dev / yarn dev
```

Depois, acesse: http://localhost:5173

## Integração com a API

O frontend chama o endpoint `/generate-from-form` por padrão.  
Ajuste a URL em `src/App.tsx` se a API estiver em outra origem (ex: porta diferente).

Procure por:

```ts
const res = await fetch("/generate-from-form", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(requestPayload),
});
```

e adapte conforme necessário.

## Design System

Os tokens de cor, espaçamento e componentes base (botões, inputs, cards etc.)
estão em `src/styles/typecreator.css`.
