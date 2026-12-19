# KNEST Quality Analytics — Authentication API

This is a small server-side login API for the static GitHub Pages dashboard.

## Deploy on Render

1. In Render, create **New → Blueprint** and connect repository `datta5566/htmlfile`.
2. Render detects the root `render.yaml` and creates the `knest-quality-auth` web service.
3. Open the service's **Environment** page and set:
   - `ADMIN_ID`: your chosen employee login ID (for example, DK)
   - `ADMIN_PASSWORD_HASH`: create a scrypt hash locally using the steps below
   - `ALLOWED_ORIGIN`: `https://datta5566.github.io`
4. Deploy. The service health endpoint should return JSON with `"configured":true`.

## Create the password hash

Run these commands on a trusted computer in the `server` folder:

```sh
npm install
npm run hash-password
```

Choose a strong password of at least 10 characters. Copy the generated `scrypt$...` string into Render as `ADMIN_PASSWORD_HASH`. Do not put the password or hash in GitHub. Render generates `JWT_SECRET` automatically from the Blueprint.

## Connect the dashboard

After Render deploys, copy its HTTPS service URL and set the dashboard's `window.KNEST_AUTH_API_BASE` to that URL before the authentication script. The frontend is deliberately left in setup mode until the real service URL is supplied.

## Security notes

- Password verification happens on the server with scrypt and timing-safe comparison.
- Login attempts are rate-limited; successful sessions use short-lived, two-hour JWTs held in page memory.
- No password, password hash, or JWT secret is committed to this repository.
- GitHub Pages still serves public HTML/JavaScript. A login gate does not make data embedded in static files private. Sensitive records must be moved behind authenticated server APIs.
- Keep this service private to the approved dashboard origin. If the GitHub Pages URL changes, update `ALLOWED_ORIGIN`.
