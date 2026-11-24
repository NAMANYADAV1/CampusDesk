FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/StudentManagement.Api/*.csproj ./
RUN dotnet restore StudentManagement.Api.csproj

COPY backend/StudentManagement.Api/ ./
RUN dotnet publish StudentManagement.Api.csproj --configuration Release --output /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish ./

ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "StudentManagement.Api.dll"]
