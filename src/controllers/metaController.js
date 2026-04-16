import { getMeta } from "../services/metaService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getMetaController = asyncHandler(async (_req, res) => {
  const meta = await getMeta();
  res.json(meta);
});
