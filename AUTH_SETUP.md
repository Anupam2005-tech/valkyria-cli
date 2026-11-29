# Hosted CLI authentication

Valkyria uses the Firebase project `valkyria-56197`. The Python package contains only its public project ID. It does not contain the Firebase Web API key.

## Configure the hosted site

In the Vercel project for `https://valkyria-cli.vercel.app`, set:

- `FIREBASE_API_KEY`: the Firebase Web API key from project `valkyria-56197`. This is read only by server routes. Do not prefix it with `NEXT_PUBLIC_`.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: the existing **Web application** OAuth client ID configured for Google sign-in in this Firebase project. Add `https://valkyria-cli.vercel.app` to that OAuth client's authorized JavaScript origins. This client ID is a public identifier, not a secret.

Google sign-in is already enabled in Firebase. Add `valkyria-cli.vercel.app` under **Authentication → Settings → Authorized domains**; the new project currently lists only `localhost` and its Firebase Hosting domains. Set the Firestore security rules for the new project before enabling vault sync. This project uses the `(default)` Firestore database.

Redeploy after changing Vercel environment variables. Old deployments retain their previous build settings.

## How sign-in works

The CLI opens the hosted `/login` page with a one-time state value, while printing only the clean login URL. The page uses Google Identity Services to obtain a Google ID token. The Vercel server verifies its signature and OAuth audience, then exchanges it with Firebase using the server-side Firebase key. The browser passes the resulting Firebase session tokens to the state-bound loopback callback. Refresh and account deletion also use Vercel server routes. The Firebase key is not sent to the browser or Python package; the Google OAuth client ID is visible in browser code by design.

Users can inspect their own browser session tokens while signing in. Protect the CLI host and its `~/.valkyria/auth.json` file accordingly. The auth file is created with owner-only permissions.

For local development, put both environment variables in ignored `client/.env.local`, run the site locally, and set `VALKYRIA_AUTH_URL=http://localhost:3000/login` for the CLI. Add `http://localhost:3000` to the Google OAuth client's authorized JavaScript origins. The local `.env.local` file is configured in this checkout.
