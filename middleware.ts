export const config = {
  matcher: '/:path*',
};

function parseCredentials(raw: string | undefined): Map<string, string> {
  const creds = new Map<string, string>();
  if (!raw) return creds;
  raw.split(',').forEach((pair) => {
    const idx = pair.indexOf(':');
    if (idx === -1) return;
    const user = pair.slice(0, idx).trim();
    const pass = pair.slice(idx + 1).trim();
    if (user && pass) creds.set(user, pass);
  });
  return creds;
}

function isAuthorized(request: Request): boolean {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Basic ')) return false;

  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }
  const sep = decoded.indexOf(':');
  if (sep === -1) return false;
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);

  const validCreds = parseCredentials(process.env.BASIC_AUTH_CREDENTIALS);
  return validCreds.get(user) === pass;
}

export default function middleware(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get('__authdebug') === '1') {
    const raw = process.env.BASIC_AUTH_CREDENTIALS;
    const validCreds = parseCredentials(raw);
    // mascara letras/dígitos mas preserva delimitadores e espaços/aspas
    // "escondidas" pra diagnosticar sem expor a senha real
    const masked = raw?.replace(/[A-Za-z]/g, 'a').replace(/[0-9]/g, '9');
    return new Response(
      JSON.stringify({
        hasEnvVar: raw !== undefined,
        envVarLength: raw?.length ?? 0,
        envVarMasked: masked ?? null,
        parsedUserCount: validCreds.size,
        parsedUsers: [...validCreds.keys()],
      }),
      { headers: { 'content-type': 'application/json' } }
    );
  }

  if (isAuthorized(request)) return;

  return new Response('Autenticação necessária', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Central de Operacoes", charset="UTF-8"',
    },
  });
}
