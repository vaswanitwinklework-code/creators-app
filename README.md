# Creators.app frontend

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck && npm run lint && npm test
npm run build && npm run e2e   # screenshots land in test-results/screens
```

## Demo data (mock backend, `src/server/auth-actions.ts`)

| What             | Value                               |
| ---------------- | ----------------------------------- |
| Existing account | `aanya@example.com` / `Creator@123` |
| Any other email  | treated as a new account            |
| OTP code         | `482916`                            |
| Taken usernames  | `maya`, `kabir`, `priya`, `admin`   |

Google and Apple sign-in are simulated. Booking data is kept in the browser and resets on reload.

## Demo URLs

| URL                           | Shows                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| `/bookings`                   | Booking dashboard (new sign-ups see the first-time page until they save availability) |
| `/bookings?call=soon`         | Call starting soon, with popup                                                        |
| `/bookings?call=live`         | Live call, with popup                                                                 |
| `/bookings?call=later`        | Back to the default                                                                   |
| `/bookings/availability`      | Availability (first-time layout)                                                      |
| `/bookings/availability?tabs` | Availability & pricing tabs                                                           |
| `/bookings?view=cancel-all`   | The "Cancel all upcoming calls" frame (no stat cards or photos)                       |

## Not in the design, so only stubbed

Pricing tab, call lobby and call screen, past calls, public booking page, brand requests.
The Accept result and the cancel confirmations were not designed either; they follow the style of the other screens.
