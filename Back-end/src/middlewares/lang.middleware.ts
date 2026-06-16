import { Request, Response, NextFunction } from 'express';

export type SupportedLang = 'vi' | 'en';

declare global {
  namespace Express {
    interface Request {
      lang: SupportedLang;
    }
  }
}

export const langMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const query = req.query.lang as string;
  const header = req.headers['accept-language']?.split(',')[0]?.split('-')[0];
  const lang = (['vi', 'en'].includes(query) ? query : (['vi', 'en'].includes(header ?? '') ? header : 'vi')) as SupportedLang;
  req.lang = lang;
  next();
};
