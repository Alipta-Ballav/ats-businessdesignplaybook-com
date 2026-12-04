import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const image = z.object({ src: z.string().max(3_000_000), w: z.number(), h: z.number() });
const schema = z.object({
  format: z.enum(["docx", "pdf"]),
  text: z.string().min(1).max(60_000),
  links: z.record(z.string().max(300), z.string().max(2000)),
  images: z.object({ headshot: image.optional(), visuals: z.array(image).max(4), on: z.boolean() }).optional(),
  style: z.record(z.string(), z.union([z.string().max(100), z.number(), z.boolean()])).optional(),
  source: z.object({ base64: z.string().max(14_000_000), text: z.string().max(60_000), name: z.string().max(200) }).optional(),
});

/** Paid Word/PDF downloads are built on the server only after the pass is verified there. */
export const exportResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => schema.parse(input))
  .handler(async ({ data, context }) => {
    const { hasExportAccess } = await import("./entitlement.server");
    if (!(await hasExportAccess(context.supabase, context.userId)))
      throw new Error("Downloads need an active pass.");
    const { buildDocx, buildPdf } = await import("./export.server");
    const input = { ...data, images: data.images as never, style: data.style as never };
    if (data.format === "docx") return buildDocx(input);
    const { getRequest } = await import("@tanstack/react-start/server");
    return buildPdf(input, new URL(getRequest().url).origin);
  });
