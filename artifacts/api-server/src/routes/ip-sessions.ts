import { Router, type IRouter } from "express";
import { db, ipSessionsTable } from "@workspace/db";
import { CreateIpSessionBody, CreateIpSessionResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/ip-sessions", async (req, res): Promise<void> => {
  const parsed = CreateIpSessionBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid IP session body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [session] = await db
    .insert(ipSessionsTable)
    .values({
      userStatus: parsed.data.userStatus,
      answerPath: parsed.data.answerPath ?? null,
      outcome: parsed.data.outcome,
    })
    .returning();

  res.status(201).json(CreateIpSessionResponse.parse(session));
});

export default router;
