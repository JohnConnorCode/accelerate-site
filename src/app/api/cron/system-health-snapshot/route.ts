import { NextRequest, NextResponse } from "next/server";
import { ADMIN_EMAIL, FROM_EMAIL, getResend } from "@/lib/email/resend";
import { loadOperationalHealth } from "@/lib/revenue-os/health";
import { withJobRun } from "@/lib/revenue-os/runs";
import { healthSnapshotClaimKey, summarizeOperationalHealth } from "@/lib/revenue-os/scheduler";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { runWithTenantRequestContext } from "@/lib/tenancy/context";
import { listTenantSystemContexts } from "@/lib/tenancy/system";

export const maxDuration = 30;

// Every other alert is recorded in the database, so a database outage would
// silence them all. This path uses only the environment Resend key.
async function alertDatabaseUnreachable(error: unknown) {
  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: "Accelerate database is unreachable",
      text: `The scheduled health check could not read the database at ${new Date().toISOString()}.\n\n${
        error instanceof Error ? error.message : "Unknown error"
      }\n\nThe admin and every database-backed feature are down until it recovers. This email repeats every 30 minutes while the check keeps failing.`,
    });
  } catch {
    console.error("[system-health] Outage alert email failed");
  }
}

// Vercel Cron always issues a GET request to the configured path (see
// vercel.json). This route was POST-only, so it was unreachable by its own
// cron trigger even after being added to the crons array — GET delegates to
// the same handler; POST stays available for manual/local triggering.
export async function GET(request: NextRequest) {
  return handleSnapshot(request);
}

export async function POST(request: NextRequest) {
  return handleSnapshot(request);
}

async function handleSnapshot(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  if (!expected || request.headers.get("authorization") !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let contexts: Awaited<ReturnType<typeof listTenantSystemContexts>>;
  try {
    contexts = await Promise.race([
      listTenantSystemContexts({ source: "system-health-cron" }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Database did not respond within 10 seconds")), 10000),
      ),
    ]);
  } catch (error) {
    await alertDatabaseUnreachable(error);
    return NextResponse.json({ error: "Database unreachable" }, { status: 503 });
  }

  try {
    const tenants = [] as Array<Record<string, unknown>>;
    for (const context of contexts) {
      try {
        const result = await runWithTenantRequestContext(context, async () => {
          const supabase = createServiceRoleClient(context);
          return withJobRun(
            supabase,
            "system-health-snapshot",
            async () => {
              const health = await loadOperationalHealth(supabase);
              const summary = summarizeOperationalHealth(health);
              return { value: summary, summary };
            },
            healthSnapshotClaimKey(),
          );
        });
        tenants.push({
          tenant: context.tenantSlug,
          status: result.claimed ? "completed" : "skipped",
          runId: result.runId,
          summary: result.value,
        });
      } catch (error) {
        tenants.push({
          tenant: context.tenantSlug,
          status: "failed",
          error: error instanceof Error ? error.message : "Health snapshot failed",
        });
      }
    }
    return NextResponse.json({
      success: true,
      tenants,
      failed: tenants.filter((tenant) => tenant.status === "failed").length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Health snapshot failed" },
      { status: 500 },
    );
  }
}
