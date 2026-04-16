import { createLabel } from "../services/labelService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createLabelController = asyncHandler(async (req, res) => {
  const label = await createLabel(req.validated.body, req.userId);
  res.status(201).json(label);
});
