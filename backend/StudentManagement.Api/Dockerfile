
# BUILD STAGE
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

# Copy project file
COPY backend/StudentManagement.Api/*.csproj ./

# Restore dependencies
RUN dotnet restore StudentManagement.Api.csproj

# Copy backend source code
COPY backend/StudentManagement.Api/ ./

# Build and publish
RUN dotnet publish StudentManagement.Api.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore


# RUNTIME STAGE
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish ./

ENV ASPNETCORE_HTTP_PORTS=10000

EXPOSE 10000

USER $APP_UID

ENTRYPOINT ["dotnet", "StudentManagement.Api.dll"]
