# Student Management System

A local student, course, and enrollment manager with a .NET 10 Web API and an Angular standalone frontend. The frontend and backend are independent projects.

## Requirements

- .NET 10 SDK
- Node.js 20.19+ or 22.12+
- MySQL 8.0+
- EF Core CLI (`dotnet tool install --global dotnet-ef --version 10.0.14`) if it is not already installed

## Project layout

```text
backend/StudentManagement.Api/
  Controllers/   REST endpoints and HTTP response mapping
  Data/          EF Core context, design-time factory, and migrations
  DTOs/          Validated API request and response contracts
  Interfaces/    Service contracts
  Models/        Database entities and relationships
  Options/       JWT configuration validation
  Services/      Database operations and authentication logic
frontend/
  src/app/pages/       Standalone dashboard, CRUD, enrollment, and auth screens
  src/app/services/    Typed HTTP and authentication services
  src/environments/    API URL configuration
```

## Configure and run

Create a MySQL database named `student_management` (or choose another name). Put your local MySQL connection string in `backend/StudentManagement.Api/appsettings.json`. The API and EF migration tooling both read it, so no connection-string environment variable is needed.

Keep signing keys out of source control. For local development, store the JWT key with .NET User Secrets:

```powershell
$bytes = New-Object byte[] 48
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
dotnet user-secrets set "Authentication:Jwt:Key" ([Convert]::ToBase64String($bytes)) --project backend\StudentManagement.Api\StudentManagement.Api.csproj
```

Apply the checked-in migration and start the API:

```powershell
dotnet ef database update --project backend\StudentManagement.Api\StudentManagement.Api.csproj --startup-project backend\StudentManagement.Api\StudentManagement.Api.csproj
dotnet run --project backend\StudentManagement.Api\StudentManagement.Api.csproj --launch-profile http
```

The API listens at `http://localhost:5186`. Scalar API documentation is available at `http://localhost:5186/scalar/v1`; the OpenAPI document is at `http://localhost:5186/openapi/v1.json`.

In another terminal:

```powershell
npm --prefix frontend start
```

The Angular app is served at `http://localhost:4200`. Create an administrator account from the registration screen, then sign in. The configured API URL is `frontend/src/environments/environment.ts`.

To create a new EF migration after changing the models, run:

```powershell
dotnet ef migrations add MigrationName --project backend\StudentManagement.Api\StudentManagement.Api.csproj --startup-project backend\StudentManagement.Api\StudentManagement.Api.csproj --output-dir Data\Migrations
```

All student, course, and enrollment endpoints require a bearer token. Registration and login are public. Passwords are hashed with ASP.NET Core's password hasher; JWT signing configuration is validated at API startup.

## Validation

```powershell
dotnet build backend\StudentManagement.Api\StudentManagement.Api.csproj
npm --prefix frontend run build
```

## Run with Docker

Install Docker Desktop, copy `.env.example` to `.env`, and replace all three example values with strong secrets. The JWT signing key must be at least 32 characters long. Start the stack from the project root:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open the frontend at `http://localhost:8080`. The Angular production build uses the same-origin `/api` route, which the frontend container proxies to the API. The API is also available directly at `http://localhost:5186`.

The API applies checked-in EF Core migrations on startup in this Compose setup. MySQL data is stored in the `mysql_data` volume and survives container restarts. Stop the services with `docker compose down`; to also delete the database volume, run `docker compose down --volumes`.

For local development outside Docker, the frontend continues to use `http://localhost:5186/api` and the API does not automatically apply migrations.
