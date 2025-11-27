import axios from 'axios';
import { startServer } from '../src/infrastructure/http/server';

const exampleFormFlow = {
  flowName: 'Captura rápida',
  steps: [
    { type: 'message', text: 'Olá! Que bom ter você aqui 😊' },
    { type: 'question', style: 'text', text: 'Como você se chama?', variable: 'nome' },
    { type: 'question', style: 'phone', text: 'Qual é seu WhatsApp?', variable: 'whatsapp' },
    {
      type: 'choice',
      text: 'Sobre qual assunto você quer falar?',
      options: ['Orçamento', 'Dúvidas', 'Outros assuntos'],
      variable: 'motivo',
    },
    { type: 'message', text: 'Perfeito {{nome}}! Já recebi seus dados.' },
    { type: 'end' },
  ],
};

describe('POST /generate-from-form', () => {
  let serverStarted = false;

  beforeAll(() => {
    if (!serverStarted) {
      startServer();
      serverStarted = true;
    }
  });

  it('gera JSON Typebot válido a partir de FormFlow', async () => {
    const res = await axios.post('http://localhost:3001/generate-from-form', exampleFormFlow);

    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('groups');
    expect(res.data).toHaveProperty('blocks');
    expect(res.data).toHaveProperty('variables');
  });
});
