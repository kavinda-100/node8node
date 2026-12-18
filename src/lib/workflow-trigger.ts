import { NodeType } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

// Canvas saves recreate nodes, so this identifies the first trigger in the
// current configuration rather than the trigger that started a past run.
export const firstWorkflowTrigger = {
  where: {
    type: {
      in: [
        NodeType.MANUAL_TRIGGER,
        NodeType.GOOGLE_FORM_TRIGGER,
        NodeType.STRIPE_TRIGGER,
      ],
    },
  },
  select: { type: true },
  orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  take: 1,
} satisfies Prisma.NodeFindManyArgs;
