import express from 'express';
import { registerRoutes } from './routes';

export function startServer() {
  const app = express();

  app.use(express.json());

  app.use((req, _res, next) => {
    console.log(`[HTTP] ${req.method} ${req.url}`);
    next();
  });

  registerRoutes(app);

  app.use((err: any, _req: any, res: any, _next: any) => {
    console.error('[ERROR]', err);
    res.status(500).json({
      error: 'Erro interno no servidor',
      details: err.message ?? err.toString(),
    });
  });

  const port = process.env.PORT || 3001;
  app.listen(port, () => {
    console.log(`🚀 API Typecreator rodando na porta ${port}`);
  });
}
