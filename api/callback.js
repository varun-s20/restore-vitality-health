// Content editor sign-in, step 2 of 2: GitHub sends the editor back here; the code is exchanged for a token,
// which is handed to the editor window (Decap CMS) on this same site only.
// Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET (from the GitHub OAuth app; see README.md).

module.exports = async (req, res) => {
  const url = new URL(req.url, 'https://placeholder');
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (req.headers.cookie || '').match(/(?:^|;\s*)cms_oauth_state=([^;]+)/);
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const origin = `${proto}://${host}`;

  let status = 'error';
  let content = { message: 'Sign-in could not be verified. Please close this window and try again.' };
  if (code && cookie && cookie[1] === state) {
    try {
      const response = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const data = await response.json();
      if (data.access_token) {
        status = 'success';
        content = { token: data.access_token, provider: 'github' };
      } else {
        content = { message: data.error_description || 'GitHub did not approve the sign-in.' };
      }
    } catch (e) {
      content = { message: 'Could not reach GitHub. Please try again.' };
    }
  }

  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const js = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', 'cms_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Signing in</title></head><body>
<p>Signing in to the content editor. This window closes by itself.</p>
<script>
(function () {
  var origin = ${js(origin)};
  var message = ${js(message)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(message, origin);
    window.removeEventListener('message', receive);
  }
  window.addEventListener('message', receive, false);
  window.opener.postMessage('authorizing:github', origin);
})();
</script>
</body></html>`);
};
