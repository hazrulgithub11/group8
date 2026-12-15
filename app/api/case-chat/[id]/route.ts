import { json, quoteId, readJsonBody } from "@/app/api/quotes/response";
import { currentStaff } from "@/lib/admin-session";
import {
  insertCaseMessage,
  listCaseMessages,
} from "@/repositories/case-message.repository";
import {
  findAssignedReferral,
  findReferral,
} from "@/repositories/quote.repository";
import { chatMessageSchema, chatRoleSchema } from "@/schemas/chat.schema";

type Context = { params: Promise<{ id: string }> };

/**
 * `?as=` says which workspace is asking, because one browser can be signed in to
 * both. The matching session must exist, and the case must be open to that person.
 */
async function authorise(request: Request, { params }: Context) {
  const { id } = await params;
  const role = chatRoleSchema.safeParse(
    new URL(request.url).searchParams.get("as"),
  );
  if (!role.success) return json({ error: "Unknown chat role." }, 400);

  const agent = role.data === "AGENT";
  const staff = await currentStaff(agent ? "AGENT" : "ADMIN");
  if (!staff) return json({ error: "Sign in to use the chat." }, 403);

  const quote = !quoteId.safeParse(id).success
    ? null
    : agent
      ? await findAssignedReferral(staff.id, id)
      : await findReferral(id);
  if (!quote?.forwardedAt) return json({ error: "Case not found." }, 404);
  return { caseId: id, staffId: staff.id };
}

export async function GET(request: Request, context: Context) {
  const access = await authorise(request, context);
  if (access instanceof Response) return access;
  return json(await listCaseMessages(access.caseId));
}

/** Saves a message and returns the whole conversation. */
export async function POST(request: Request, context: Context) {
  const access = await authorise(request, context);
  if (access instanceof Response) return access;

  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const parsed = chatMessageSchema.safeParse(body);
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message ?? "Check your message." },
      400,
    );
  }
  await insertCaseMessage(access.caseId, access.staffId, parsed.data.text);
  return json(await listCaseMessages(access.caseId), 201);
}
