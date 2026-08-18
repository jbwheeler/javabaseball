# Ballpark Road Trip

A full-stack MLB road trip planner. Pick any combination of MLB stadiums, build a custom road trip, optimize the route by geography, and save your trip to the cloud. Live scores, standings, league leaders, and betting odds are all pulled from real APIs.

---

## Quick Start

### Prerequisites

| Tool | Version |
|---|---|
| Java | 21+ |
| Maven | bundled via `./mvnw` |
| Node | 18+ |
| npm | 9+ |
| Mapbox account | Free — mapbox.com |

### 0 — Add your Mapbox token (required)

The interactive map requires a free [Mapbox](https://mapbox.com) access token.

1. Sign up at mapbox.com and copy your **public token** from the dashboard
2. Open `frontend/src/environments/environment.ts` and replace the placeholder:

```ts
mapboxToken: 'YOUR_MAPBOX_TOKEN_HERE'  // ← paste your pk.eyJ1... token here
```

Without this the map page will be blank — everything else (scores, standings, stats, odds, teams, auth) works without it.

### 1 — Start the backend

```bash
cd backend
./mvnw spring-boot:run
```

The API starts on **http://localhost:8080**.  
H2 console (dev only): http://localhost:8080/h2-console — JDBC URL `jdbc:h2:mem:ballparkdb`, no password.

### 2 — Start the frontend

```bash
cd frontend
npm install
npx ng serve
```

The app opens on **http://localhost:4200**.

### Environment variables (optional)

All backend defaults work out of the box for local development. Override via env var or edit `backend/src/main/resources/application.properties`.

| Variable | Default | Purpose |
|---|---|---|
| `JWT_SECRET` | (hardcoded dev key) | HS256 signing key — change in production |
| `ODDS_API_KEY` | (included) | The-Odds-API key |
| `CORS_ORIGINS` | `http://localhost:4200` | Allowed origins |

---

## Running E2E Tests (Cypress)

Both servers must be running before executing tests.

```bash
cd frontend

# Interactive test runner
npx cypress open

# Headless CI run
npx cypress run
```

---

## Project Structure

```
ballpark-road-trip-java/
├── backend/                         # Spring Boot 3.5 REST API
│   └── src/main/java/com/ballpark/api/
│       ├── config/SecurityConfig.java
│       ├── controller/              # HTTP layer — thin, delegates to services
│       ├── model/
│       │   ├── dto/                 # Request/response records (AuthDtos, TripDtos, MlbDtos)
│       │   └── entity/              # JPA entities (AppUser, Trip, TripStop)
│       ├── repository/              # Spring Data JPA interfaces
│       ├── security/JwtAuthFilter.java
│       └── service/                 # Business logic (AuthService, TripApiService, MlbService…)
│
└── frontend/                        # Angular 22 SPA
    └── src/app/
        ├── core/
        │   ├── guards/auth.guard.ts
        │   ├── interceptors/auth.interceptor.ts
        │   ├── models/
        │   └── services/            # api.service, auth.service, trip.service
        ├── features/                # One directory per route (auth, map, trips, scores…)
        └── shared/components/nav/
```

---

## Architecture

### Backend — Java 21 / Spring Boot 3.5

**Request flow:**

```
HTTP Request
  → JwtAuthFilter          (validates Bearer token, populates SecurityContext)
  → SecurityFilterChain    (checks authorization rules)
  → @RestController        (validates input, delegates to service)
  → @Service               (business logic, calls repository or external API)
  → @Repository            (Spring Data JPA — generates SQL at runtime)
  → H2 / PostgreSQL
```

**Key decisions:**

- **Stateless sessions** — No server-side session storage. Every request carries a JWT. The filter validates it, loads the user from the database, and populates `SecurityContextHolder`. This scales horizontally without sticky sessions.

- **DTO layer** — Entities (`AppUser`, `Trip`) are never sent directly over the wire. DTOs (`AuthResponse`, `TripDto`) decouple the API contract from the database schema. Records are used for DTOs because they are immutable and require no boilerplate.

- **Controller → Service → Repository** — The three-layer pattern keeps each class responsible for exactly one thing. Controllers handle HTTP concerns (status codes, request parsing). Services own business rules. Repositories own data access.

- **H2 in development, PostgreSQL in production** — Switching databases is a one-line change in `application.properties`. JPA/Hibernate generates the schema automatically from entity annotations.

### Frontend — Angular 22

**Data flow:**

```
User interaction
  → Component (minimal logic, delegates to service)
  → Service (state management with Signals, HTTP calls via ApiService)
  → HttpClient + authInterceptor (attaches Bearer token automatically)
  → Spring Boot REST API
```

**Key decisions:**

- **Angular Signals** — `signal()`, `computed()`, and `effect()` replace RxJS Subjects for local state. `TripService` uses a `signal<TripStop[]>` as the single source of truth. Any component that reads `tripService.stops()` re-renders automatically when stops change — no manual subscriptions.

- **Functional interceptor** — `authInterceptor` is a plain function (`HttpInterceptorFn`) registered in `app.config.ts`. It clones every outgoing request and adds the `Authorization: Bearer` header if a token exists in localStorage. No class, no `implements`, no `@Injectable`.

- **Functional route guard** — `authGuard` (`CanActivateFn`) is a single function. If the user is not logged in it returns a `UrlTree` redirecting to `/login`. Returning a `UrlTree` instead of calling `router.navigate()` is the idiomatic Angular approach — the router handles the redirect itself.

- **Lazy-loaded routes** — Every feature module (Scores, Standings, Trips, etc.) is loaded only when the user navigates to it. The initial bundle stays small.

- **Standalone components** — There is no `NgModule`. Every component declares its own imports array. Angular resolves the dependency graph at build time, enabling better tree-shaking.

---

## Features

| Feature | Details |
|---|---|
| **Interactive map** | Mapbox GL JS, all 30 MLB stadiums, team colors |
| **Scores** | Live/recent game scores from MLB Stats API |
| **Standings** | AL/NL division standings |
| **League leaders** | Top 5 in batting avg, HR, RBI, ERA, strikeouts |
| **Betting odds** | Today's moneylines + World Series futures (The-Odds-API) |
| **Teams** | Full roster, stats, and team info for all 30 clubs |
| **Trip builder** | Add stadiums, drag-to-reorder, mark visited |
| **Route optimizer** | Greedy nearest-neighbor algorithm (Haversine distance) |
| **Cloud sync** | JWT-authenticated save/load to backend database |
| **Auth** | Register, login, logout — BCrypt passwords, HS256 JWT |

---

## Java / Spring Boot Concepts Demonstrated

| Concept | Where |
|---|---|
| Spring Security filter chain | `SecurityConfig.java` |
| JWT authentication (JJWT 0.12) | `JwtService.java`, `JwtAuthFilter.java` |
| `OncePerRequestFilter` | `JwtAuthFilter.java` |
| `@AuthenticationPrincipal` | `TripsController.java` — injects the logged-in user directly |
| Spring Data JPA repositories | `UserRepository.java`, `TripRepository.java` |
| `@OneToMany` / `@ManyToOne` with cascades | `Trip.java` → `TripStop.java` |
| `orphanRemoval = true` | Deletes stops automatically when removed from the list |
| `@Transactional` | `TripApiService.saveTrip()` — atomic save of trip + all stops |
| Record DTOs | `AuthDtos.java`, `TripDtos.java` — immutable, zero boilerplate |
| `ResponseStatusException` | Clean HTTP error responses from service layer |
| `RestClient` (Spring 6.1) | `MlbService`, `OddsService` — replaces `RestTemplate` |
| Custom `ObjectMapper` per client | `OddsService` — snake_case deserialization without polluting global config |
| `@Value` injection | `JwtService`, `SecurityConfig` — externalized configuration |
| CORS configuration | `SecurityConfig.corsConfigurationSource()` |

## Angular Concepts Demonstrated

| Concept | Where |
|---|---|
| `signal()` / `computed()` / `effect()` | `TripService`, `AuthService`, all feature components |
| `HttpInterceptorFn` (functional) | `auth.interceptor.ts` |
| `CanActivateFn` (functional guard) | `auth.guard.ts` |
| `withInterceptors()` | `app.config.ts` |
| Standalone components | Every component — no NgModule |
| Lazy-loaded routes | `app.routes.ts` — `loadComponent()` for all feature routes |
| `@AuthenticationPrincipal` equivalent | `AuthService.username` signal, read by `NavComponent` |
| CDK Drag & Drop | `TripsComponent` — drag-to-reorder stop list |
| Angular Material | Forms, cards, toolbar, badges, buttons, icons throughout |
| `OnInit` lifecycle hook | `TripsComponent.ngOnInit()` — loads trip from cloud on enter |
| Page Object Model (Cypress) | `cypress/support/page-objects/` — selectors separated from test logic |

---

## Swapping H2 for PostgreSQL (Production)

1. Add the PostgreSQL driver to `backend/pom.xml`:

```xml
<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
  <scope>runtime</scope>
</dependency>
```

2. Update `application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/ballparkdb
spring.datasource.username=youruser
spring.datasource.password=yourpassword
spring.jpa.hibernate.ddl-auto=validate
```

3. Remove the H2 dependency from `pom.xml`.

Hibernate creates the schema automatically in development (`create-drop`). Use `validate` in production with a migration tool like Flyway or Liquibase.
