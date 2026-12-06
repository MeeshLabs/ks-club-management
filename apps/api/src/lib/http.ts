/** Throw this from any route; the error handler in app.ts turns it into a JSON response. */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

export const notImplemented = (what: string) => new HttpError(501, `${what} is not built yet`);
