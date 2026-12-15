import { addMessage, listMessages } from "@/features/underwriter/chat";
import { getCase } from "@/features/underwriter/data";
import { chatMessageSchema } from "@/schemas/chat.schema";

type Context = { params: Promise<{ id: string }> };

const notFound = () =>
  Response.json({ error: "This case could not be found." }, { status: 404 });

// TODO: once staff sign-in is connected, check the session here and take the
// sender from it instead of trusting `from` in the request.
export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!(await getCase(id))) return notFound();
  return Response.json(await listMessages(id), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  if (!(await getCase(id))) return notFound();

  const parsed = chatMessageSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Check your message." },
      { status: 400 },
    );
  }
  return Response.json(await addMessage(id, parsed.data), { status: 201 });
}
