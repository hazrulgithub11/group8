import { requireApiRole } from "@/features/auth/server";
import { parseSearchParams, withApiHandler } from "@/lib/api-handler";
import { apiOk } from "@/lib/api-response";
import { paginationQuerySchema } from "@/schemas/common.schema";
import { userService } from "@/services/user.service";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (request) => {
  const session = await requireApiRole(["ADMIN"], request.headers);
  const query = parseSearchParams(request.url, paginationQuerySchema);
  const result = await userService.listUsers(session.user.role, query);

  return apiOk(result.items, { pagination: result.pagination });
});
