# ── Build stage ──────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/nightly/sdk:10.0 AS build
WORKDIR /src

COPY api/RailRip/RailRip.csproj ./
RUN dotnet restore

COPY api/RailRip/ ./
RUN dotnet publish -c Release -o /app/publish

# ── Runtime stage ─────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/nightly/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish ./

# Install scripts served at /install-linux.sh and /install-windows.ps1
COPY web/scripts/install-linux.sh   ./
COPY web/scripts/install-windows.ps1 ./

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

ENV ASPNETCORE_URLS=http://0.0.0.0:5159
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "RailRip.dll"]
