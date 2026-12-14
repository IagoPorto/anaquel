export const json = (data: unknown, status = 200) => Response.json(data, { status });

/**
 * State-changing routes only take content types that HTML forms cannot send.
 * A cross-site page would need a CORS preflight, which we never answer.
 */
export const hasType = (request: Request, type: string) =>
  request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() === type;
