import { NextResponse } from "next/server";
import { withApiHandler } from "@/lib/api-handler";
import { checkDatabaseHealth } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async () => {
  const database = await checkDatabaseHealth();
  const status = database.connected ? "ok" : "degraded";
  const httpStatus = database.connected ? 200 : 503;

  return NextResponse.json(
    {
      success: database.connected,
      data: {
        status,
        timestamp: new Date().toISOString(),
        database,
      },
    },
    {
      status: httpStatus,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
});
