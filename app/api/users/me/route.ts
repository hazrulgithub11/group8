import { requireApiAuth } from "@/features/auth/server";
import { parseJsonBody, withApiHandler } from "@/lib/api-handler";
import { apiOk } from "@/lib/api-response";
import { updateProfileSchema } from "@/schemas/user.schema";
import { userService } from "@/services/user.service";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (request) => {
  const session = await requireApiAuth(request.headers);
  const profile = await userService.getProfile(session.user.id);
  return apiOk(profile);
});

export const PATCH = withApiHandler(async (request) => {
  const session = await requireApiAuth(request.headers);
  const input = await parseJsonBody(request, updateProfileSchema);
  const updated = await userService.updateProfile(session.user.id, input);
  return apiOk(updated);
});
