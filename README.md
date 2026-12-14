# NZ Income Tax Calculator

A tool to estimate income tax for an individual in New Zealand. You enter an annual income and it shows how much tax is owed.

## Running it

Requires Node.js 22.12 or later (developed on Node 26, see `.nvmrc`). Check your version with `node --version`. If you don't have Node, or yours is older:

- **Download it** from [nodejs.org](https://nodejs.org) (the LTS version is fine), or
- **Use a version manager:**
  - macOS/Linux: install [nvm](https://github.com/nvm-sh/nvm), then run `nvm install` in the project folder. It reads `.nvmrc` and switches to that version.
  - Windows: install [nvm-windows](https://github.com/coreybutler/nvm-windows), then run `nvm install 26` and `nvm use 26`.

```bash
npm install   # installs everything (root, backend and frontend)
npm start     # starts the API and the web app, then opens the browser
npm test      # runs the tax calculation tests
```

- Web app: http://localhost:5173
- API: http://localhost:3001

Linting and formatting: `npm run lint:check` / `npm run lint:fix`

## Test cases

All four provided cases pass (`backend/src/tax/test/calculateTax.test.ts`):

| Income   | Tax to pay |
| -------- | ---------- |
| $10,000  | $1,050.00  |
| $35,000  | $5,033.00  |
| $100,000 | $22,877.50 |
| $220,000 | $64,877.50 |

## How it works

**Progressive tax:** each slice of income is taxed at its own bracket's rate. Someone earning $100,000 doesn't pay 33% on all of it. They pay 10.5% on the first $15,600, 17.5% on the next $37,900, and so on. `calculateTax` loops through the brackets, taxes the part of the income that falls in each one, and adds them up.

**API:** the frontend sends the income to the backend, which validates it and returns the tax.

```
POST /api/tax
{ "income": 100000 }

200 OK
{ "income": 100000, "tax": 22877.5 }

400 Bad Request (missing, non-numeric or negative income)
{ "error": "Income must be a positive number" }
```

## Project structure

```
backend/                     Node + Express + TypeScript
  src/server.ts              API endpoint and input validation
  src/tax/calculateTax.ts    Tax brackets and calculation
  src/tax/test/              Tests (Vitest)
frontend/                    React + TypeScript (Vite)
  src/App.tsx                Income input and result
```

npm workspaces tie the two together, so there's one install and one lock file.

## Decisions

- **I kept the backend and frontend separate.** I thought about building everything into a frontend-only app, but splitting them gives each part one job: the backend owns the tax rules, the frontend owns the experience. Each can be tested, changed and deployed on its own, and the frontend could be swapped out without touching the calculation.
- **The calculation lives on the backend.** Tax rates change, so the rules sit in one place that any tool can call. Updating them doesn't require a frontend release.
- **Tax brackets are kept separately as data.** When IRD changes the rates, you can edit the numbers in the `TAX_BRACKETS` array without touching the calculation.
- **I wrote the tests first.** The brief gave the expected answers, so I started from those four cases, then made them pass.
- **API validation.** The API rejects missing, non-numeric or negative income.
- **The UI is deliberately minimal.** It's one question and one input, styled with Hnry's brand colours, and it accepts natural input like `$85,000`.
- **The Vite dev proxy forwards `/api` to the backend,** which avoids CORS without extra dependencies.
- **Biome handles linting and formatting:** one fast tool instead of ESLint plus Prettier.

## What I'd do next

### Product improvements

1. **Show a breakdown per bracket.** This would help support staff explain to someone why they owe what they owe.
2. **Handle loading and validation better in the UI.** Show a loading state, validate client side for faster feedback, and give clearer error messages. (eg. text inputs never reach the API)
3. **Support different tax years.** Store bracket sets by date, so past or upcoming rates can be calculated.

### Engineering improvements

1. **Do the money maths in integer cents.** The calculation uses JavaScript decimals and rounds once at the end. That's correct for the test cases, but working in whole cents would rule out rounding a cent down.
2. **Test more.**
   - Backend: API tests that send real requests to the endpoint, checking the status codes and the validation (text, negative or missing income).
   - Frontend: Test expected behaviour
     - Type an income, submit, and check the result appears
     - Check that errors from the API are shown.
3. **Separate building the API from starting the server.** Right now `server.ts` both defines the endpoint and calls `app.listen`. With only one endpoint, keeping them together was simple and made sense. As the API grows, I'd move routes into their own module and export the app from there, keeping `server.ts` just for listening. That also lets API tests import the app without opening a real port.

### Getting it production ready

1. **Set up a CI/CD pipeline** that runs the linter and tests on every change and deploys automatically.
2. **Add security and code quality scanning,** such as dependency vulnerability checks
3. **Add integration tests** that run the frontend and backend together, end to end.

## Notes

- **First time using Express:** this was my first project with Express. AI suggested it. it's the most widely used Node web framework and well documented, so it was a good one to learn on. It also meant I didn't have to work with Node's built-in `http` module directly, which can get confusing (parsing request bodies and routing by hand).
- **First time using Vite:** I'd used Create React App before, but it's now deprecated and replaced with Vite.
