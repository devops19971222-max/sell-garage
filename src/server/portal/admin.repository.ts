import { db } from "@/lib/db";
import { portalQuoteOwnershipWhere } from "@/server/portal/quotes";

export async function listPortalUsers() {
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      blocked: true,
      emailVerifiedAt: true,
      createdAt: true,
    },
  });

  return Promise.all(
    users.map(async (user) => {
      const ownershipWhere = portalQuoteOwnershipWhere(user);

      const [quoteCount, acceptedQuoteCount] = await Promise.all([
        db.quote.count({ where: ownershipWhere }),
        db.quote.count({
          where: { ...ownershipWhere, status: "ACCEPTED" },
        }),
      ]);

      return {
        ...user,
        quoteCount,
        acceptedQuoteCount,
      };
    }),
  );
}
