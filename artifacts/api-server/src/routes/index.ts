import { Router, type IRouter } from "express";
import healthRouter from "./health";
import emailsRouter from "./emails";
import ipSessionsRouter from "./ip-sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(emailsRouter);
router.use(ipSessionsRouter);

export default router;
