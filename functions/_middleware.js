// Versión para celular: misma dirección, otra página.
// Si el pedido viene de un celular, en las páginas principales se sirve /celular/<ruta> (que tiene su propio diseño).
// La dirección no cambia, así que Google ve una sola página por tema. Las páginas de celular apuntan (canonical) a la principal.
const PAGINAS = new Set(["/", "/producto/", "/shopping-intelligence/", "/planes/", "/blog/"]);
const CELULAR = /Mobi|Android.*Mobile|iPhone|iPod|Windows Phone|BlackBerry|Opera Mini|IEMobile/i;

export async function onRequest(ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const ruta = url.pathname;

  // Nadie entra directo a /celular/: se lo manda a la dirección principal.
  if (ruta === "/celular" || ruta.startsWith("/celular/")) {
    const destino = ruta.replace(/^\/celular/, "") || "/";
    return Response.redirect(new URL(destino + url.search, url.origin).toString(), 301);
  }

  if ((request.method === "GET" || request.method === "HEAD") && PAGINAS.has(ruta)) {
    // Para probar a mano: ?ver=pc o ?ver=movil.
    const ver = url.searchParams.get("ver");
    const celular = ver === "movil" ? true : ver === "pc" ? false : CELULAR.test(request.headers.get("User-Agent") || "");
    const res = celular ? await env.ASSETS.fetch(new URL("/celular" + ruta, url.origin), request) : await ctx.next();
    const r = new Response(res.body, res);
    r.headers.append("Vary", "User-Agent");
    return r;
  }
  return ctx.next();
}
