// Vercel Routing Middleware: every path answers 404 with the plain page below
// (same markup as index.html; test/middleware.test.mjs keeps them identical).
// No dependencies. Remove this file to serve the static files again.

export const config = {
  matcher: ["/:path*"],
};

export const NOT_FOUND_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>404</title>
</head>
<body>
<h1>404</h1>
<p>Page not found.</p>
<p>For help, email <a href="mailto:support@viewnot.com">support@viewnot.com</a>.</p>
</body>
</html>
`;

export default function middleware() {
  return new Response(NOT_FOUND_HTML, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
