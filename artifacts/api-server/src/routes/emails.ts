import { Router, type IRouter } from "express";
import { db, emailsTable } from "@workspace/db";
import { CaptureEmailBody, CaptureEmailResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/emails", async (req, res): Promise<void> => {
  const parsed = CaptureEmailBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid email capture body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // TODO: Plug in a real email sending service here (e.g. Resend, SendGrid, Postmark)
  // For now we just store the email address and answer path.

  const [capture] = await db
    .insert(emailsTable)
    .values({
      email: parsed.data.email,
      sessionOutcome: parsed.data.sessionOutcome,
      answerPath: parsed.data.answerPath ?? null,
    })
    .returning();

  res.status(201).json(CaptureEmailResponse.parse(capture));
});

export default router;
