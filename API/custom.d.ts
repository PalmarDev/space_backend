// custom.d.ts
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string }; // O la estructura que tenga tu payload
    }
  }
}

export {};
