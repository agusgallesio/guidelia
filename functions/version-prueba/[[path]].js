// /version-prueba/*  -> en el celular, la versión nueva (las páginas de /version-prueba/);
// en la compu, la web actual (las mismas páginas de la raíz), sin cambiar la dirección.
// Para probar a mano: ?ver=pc o ?ver=movil.

const PAGINAS = {
  "/version-prueba/": "/",
  "/version-prueba/producto/": "/producto/",
  "/version-prueba/shopping-intelligence/": "/shopping-intelligence/",
  "/version-prueba/planes/": "/planes/",
  "/version-prueba/calculadora/": "/calculadora/",
  "/version-prueba/blog/": "/blog/",
};

const CELULAR = /Mobi|iPhone|iPod|Android|IEMobile|Opera Mini|BlackBerry/i;

export function esCelular(request, url) {
  const ver = url.searchParams.get("ver");
  if (ver === "pc") return false;
  if (ver === "movil") return true;
  return CELULAR.test(request.headers.get("User-Agent") || "");
}

export async function onRequestGet(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const destino = PAGINAS[url.pathname];
  if (!destino) return next();

  const celular = esCelular(request, url);
  const res = celular ? await next() : await env.ASSETS.fetch(new Request(new URL(destino, url), request));

  const salida = new Response(res.body, res);
  salida.headers.set("Vary", "User-Agent");
  salida.headers.set("Cache-Control", "no-store");
  return salida;
}
