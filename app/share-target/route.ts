// Reached only if public/sw.js is not running yet. Nothing sent here is read or kept.
export const POST = (request: Request) => Response.redirect(new URL("/add", request.url), 303);
