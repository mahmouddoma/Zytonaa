# Zytonaa

Arabic/English Angular portfolio and admin console backed by the Zytonaa ASP.NET Core API and SQL Server. This working copy integrates the recovered Angular 22 migration with the pending Step 6 auth changes. It uses Angular 22.3.3, CLI/build tooling 22.3.1, RxJS 7.8 and TypeScript 6.0.3 on Node 24.22.1. The separate upgrade branch and its repaired worktree remain intact.

## Local development

Use `npm ci` when dependencies need installing, then `npm start` and open `http://localhost:4200`. Start the actual local backend on `http://localhost:5002` with an isolated SQL Server database. Development configuration is `src/environments/environment.development.ts`. Production builds use `src/environments/environment.ts` (`https://zytonaa.com/api`); do not use that configuration for acceptance writes.

The backend's existing Development settings select SQLite. Explicitly disable it and configure dedicated SQL Server acceptance storage; SQLite and API mocks do not satisfy Step 6.

## Authentication

Login uses username/password. First login requires changing the temporary password using a restricted setup token. Normal access tokens are in localStorage; refresh tokens are HttpOnly cookies and are never stored in JavaScript storage. Refresh/logout send `X-Zytonaa-Request: 1` with credentials. Signed-in admins can change their own password; only the configured primary admin can manage accounts and reset another admin's temporary password. Only the primary admin can recover a forgotten password using an emailed OTP; configure `Admin:InitialEmail` and SMTP on the backend. Legacy OTP login routes remain unavailable.

## Verification

```powershell
npm run build -- --configuration production
npm test -- --watch=false
npm audit
npm audit --omit=dev
```

Unit tests use Angular HTTP testing and are not real-backend acceptance evidence. No `ng e2e` target is configured. Browser CRUD, bilingual persistence and backend-restart acceptance require the actual API and SQL Server.

See [API_CONTRACT.md](API_CONTRACT.md) for current integration details and [STEP6_READINESS_REPORT.md](STEP6_READINESS_REPORT.md) for checks, branch provenance and release blockers. Other backend specification/Jira documents are historical planning inputs whose OTP and readiness statements are obsolete.

See [STEP7_SECURITY_REPORT.md](STEP7_SECURITY_REPORT.md) for security fixes and final local acceptance. Production builds generate Angular script CSP; the actual frontend host must also supply the reviewed response headers. The `production,security-acceptance` configuration builds an optimized bundle against the isolated localhost API for CSP verification with `scripts/serve-security-build.cjs`. This loopback test server is not a production hosting configuration. Authentication now synchronizes logout across tabs and guards stale refresh responses; logout revokes all account sessions on the backend.
