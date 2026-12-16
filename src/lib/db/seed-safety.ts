type SeedEnvironment = {
  nodeEnv?: string;
  databaseUrl?: string;
};

const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);

function isLocalDatabaseUrl(databaseUrl: string): boolean {
  if (/^file:/i.test(databaseUrl)) return true;

  try {
    return localHosts.has(new URL(databaseUrl).hostname);
  } catch {
    return false;
  }
}

export function assertLocalSeedDatabase({
  nodeEnv,
  databaseUrl,
}: SeedEnvironment): void {
  if (nodeEnv === "production") {
    throw new Error("Sample seed data must never be written in production.");
  }

  if (!databaseUrl || !isLocalDatabaseUrl(databaseUrl)) {
    throw new Error(
      "Sample seed data is restricted to a local database. Use the admin console to add reviewed production content."
    );
  }
}
