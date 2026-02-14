import { Router } from 'express';
import type { Request, Response } from 'express';

interface ModelProvider {
  id: string;
  name: string;
  available: boolean;
}

export function createModelsRouter(): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    const providers: ModelProvider[] = [
      {
        id: 'mock',
        name: 'Mock (Development)',
        available: true,
      },
      {
        id: 'anthropic',
        name: 'Claude (Anthropic)',
        available: !!process.env.ANTHROPIC_API_KEY,
      },
      {
        id: 'openai',
        name: 'GPT (OpenAI)',
        available: !!process.env.OPENAI_API_KEY,
      },
    ];

    const current = process.env.MODEL_PROVIDER || 'mock';

    res.json({ providers, current });
  });

  return router;
}
