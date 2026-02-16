import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Get current user from localStorage ID.
 */
export const getCurrentUser = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return null;
    const user = await ctx.db.get(args.userId as any);
    return user ? { id: user._id, name: user.name, email: user.email } : null;
  },
});

/**
 * Get all categories with their nominees.
 * Ordered by displayOrder.
 */
export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    
    // Sort by displayOrder
    categories.sort((a, b) => a.displayOrder - b.displayOrder);

    // Fetch nominees for each category
    const categoriesWithNominees = await Promise.all(
      categories.map(async (category) => {
        const nominees = await ctx.db
          .query("nominees")
          .withIndex("byCategory", (q) => q.eq("categoryId", category._id))
          .collect();
        
        return {
          ...category,
          nominees,
        };
      })
    );

    return categoriesWithNominees;
  },
});

/**
 * Get a single category with its nominees.
 */
export const getCategory = query({
  args: { categoryId: v.id("categories") },
  handler: async (ctx, args) => {
    const category = await ctx.db.get(args.categoryId);
    if (!category) return null;

    const nominees = await ctx.db
      .query("nominees")
      .withIndex("byCategory", (q) => q.eq("categoryId", args.categoryId))
      .collect();

    return { ...category, nominees };
  },
});

/**
 * Get categories/nominees for a party's ballot template.
 * Falls back to legacy categories if template is not set.
 */
export const getPartyBallotCategories = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    const party = await ctx.db.get(args.partyId);
    if (!party) return [];

    if (!party.ballotTemplateId) {
      const legacyCategories = await ctx.db.query("categories").collect();
      legacyCategories.sort((a, b) => a.displayOrder - b.displayOrder);
      return await Promise.all(
        legacyCategories.map(async (category) => {
          const nominees = await ctx.db
            .query("nominees")
            .withIndex("byCategory", (q) => q.eq("categoryId", category._id))
            .collect();
          return { ...category, nominees };
        })
      );
    }

    const templateCategories = await ctx.db
      .query("templateCategories")
      .withIndex("byTemplate", (q) => q.eq("templateId", party.ballotTemplateId!))
      .collect();

    templateCategories.sort((a, b) => a.displayOrder - b.displayOrder);

    return await Promise.all(
      templateCategories.map(async (category) => {
        const nominees = await ctx.db
          .query("templateNominees")
          .withIndex("byTemplateCategory", (q) => q.eq("templateCategoryId", category._id))
          .collect();
        return { ...category, nominees };
      })
    );
  },
});

/**
 * Get the current leaderboard (all submitted ballots aggregated).
 */
export const getLeaderboard = query({
  args: {},
  handler: async (ctx) => {
    // Get all submitted ballots
    const ballots = await ctx.db
      .query("ballots")
      .filter((q) => q.eq(q.field("submittedAt"), undefined))
      .collect();

    // Aggregate points by user
    const userScores: Record<string, number> = {};
    for (const ballot of ballots) {
      userScores[ballot.userId] = (userScores[ballot.userId] || 0) + ballot.points;
    }

    // Get user details
    const leaderboard = await Promise.all(
      Object.entries(userScores).map(async ([userId, totalPoints]) => {
        const user = await ctx.db.get(userId as any);
        return {
          userId,
          name: user?.name || user?.email || "Anonymous",
          totalPoints,
        };
      })
    );

    // Sort by points (highest first)
    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);

    return leaderboard;
  },
});

/**
 * Get all revealed winners (for live updates).
 */
export const getWinners = query({
  args: {},
  handler: async (ctx) => {
    const winners = await ctx.db.query("winners").collect();
    
    // Enrich with category and nominee details
    const enrichedWinners = await Promise.all(
      winners.map(async (winner) => {
        const category = await ctx.db.get(winner.categoryId);
        const nominee = await ctx.db.get(winner.nomineeId);
        return {
          ...winner,
          categoryName: category?.name,
          nomineeName: nominee?.name,
          movie: nominee?.movie,
        };
      })
    );

    return enrichedWinners;
  },
});

/**
 * Get a user's ballot for a specific party.
 */
export const getUserPartyBallot = query({
  args: { 
    userId: v.optional(v.string()),
    partyId: v.optional(v.id("parties")),
  },
  handler: async (ctx, args) => {
    if (!args.userId || !args.partyId) return {};

    const ballots = await ctx.db
      .query("ballots")
      .filter(q => 
        q.and(
          q.eq(q.field("userId"), args.userId as any),
          q.eq(q.field("partyId"), args.partyId)
        )
      )
      .collect();

    const ballotByCategory: Record<string, { nomineeId: string; points: number }> = {};
    for (const ballot of ballots) {
      ballotByCategory[ballot.categoryId] = {
        nomineeId: ballot.nomineeId,
        points: ballot.points,
      };
    }

    return ballotByCategory;
  },
});

/**
 * Get current authenticated user's ballot for a specific party.
 */
export const getMyPartyBallot = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return {};

    const ballots = await ctx.db
      .query("ballots")
      .filter((q) =>
        q.and(
          q.eq(q.field("userId"), userId),
          q.eq(q.field("partyId"), args.partyId)
        )
      )
      .collect();

    const ballotByCategory: Record<string, { nomineeId: string; points: number }> = {};
    for (const ballot of ballots) {
      ballotByCategory[ballot.categoryId] = {
        nomineeId: ballot.nomineeId,
        points: ballot.points,
      };
    }

    return ballotByCategory;
  },
});

/**
 * Get the current user's ballot (all their votes, no party filter).
 */
export const getUserBallot = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    let effectiveUserId = userId;
    
    if (!effectiveUserId) {
      const existingDemo = await ctx.db
        .query("users")
        .filter(q => q.eq(q.field("email"), "demo@example.com"))
        .first();
      
      if (existingDemo) {
        effectiveUserId = existingDemo._id;
      } else {
        return null;
      }
    }

    const ballots = await ctx.db
      .query("ballots")
      .filter((q) => q.eq(q.field("userId"), effectiveUserId))
      .collect();

    // Return as record keyed by categoryId
    const ballotByCategory: Record<string, { nomineeId: string; points: number; submittedAt: number }> = {};
    for (const ballot of ballots) {
      ballotByCategory[ballot.categoryId] = {
        nomineeId: ballot.nomineeId,
        points: ballot.points,
        submittedAt: ballot.submittedAt,
      };
    }

    return ballotByCategory;
  },
});

/**
 * Get all ballots (admin function).
 */
export const getAllBallots = query({
  args: {},
  handler: async (ctx) => {
    const ballots = await ctx.db.query("ballots").collect();

    // Group by user
    const ballotsByUser: Record<string, any[]> = {};
    for (const ballot of ballots) {
      if (!ballotsByUser[ballot.userId]) {
        ballotsByUser[ballot.userId] = [];
      }
      ballotsByUser[ballot.userId].push({
        categoryId: ballot.categoryId,
        nomineeId: ballot.nomineeId,
        points: ballot.points,
        submittedAt: ballot.submittedAt,
      });
    }

    // Enrich with user details
    const enrichedBallots = await Promise.all(
      Object.entries(ballotsByUser).map(async ([userId, votes]) => {
        const user = await ctx.db.get(userId as any);
        return {
          userId,
          userName: user?.name || user?.email || "Anonymous",
          voteCount: votes.length,
          votes,
        };
      })
    );

    return enrichedBallots;
  },
});

/**
 * Get ballot templates that can be used when creating a party.
 */
export const getBallotTemplates = query({
  args: {},
  handler: async (ctx) => {
    const templates = await ctx.db
      .query("ballotTemplates")
      .withIndex("byActive", (q) => q.eq("isActive", true))
      .collect();

    templates.sort((a, b) => {
      const ay = a.year ?? 0;
      const by = b.year ?? 0;
      return by - ay || a.name.localeCompare(b.name);
    });

    return templates;
  },
});

export const getBallotTemplateDetail = query({
  args: { templateId: v.id("ballotTemplates") },
  handler: async (ctx, args) => {
    const template = await ctx.db.get(args.templateId)
    if (!template) return null

    const categories = await ctx.db
      .query("templateCategories")
      .withIndex("byTemplate", (q) => q.eq("templateId", args.templateId))
      .collect()

    categories.sort((a, b) => a.displayOrder - b.displayOrder)

    const categoriesWithNominees = await Promise.all(
      categories.map(async (category) => {
        const nominees = await ctx.db
          .query("templateNominees")
          .withIndex("byTemplateCategory", (q) => q.eq("templateCategoryId", category._id))
          .collect()
        return { ...category, nominees }
      })
    )

    return { ...template, categories: categoriesWithNominees }
  },
});

/**
 * Get the current user's parties.
 */
export const getMyParties = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return [];

    const memberships = await ctx.db
      .query("partyMembers")
      .filter(q => q.eq(q.field("userId"), args.userId as any))
      .collect();

    const parties = await Promise.all(
      memberships.map(async (membership) => {
        const party = await ctx.db.get(membership.partyId);
        const template = party?.ballotTemplateId ? await ctx.db.get(party.ballotTemplateId) : null
        return {
          ...party,
          role: membership.role,
          joinedAt: membership.joinedAt,
          ballotTemplateName: template?.name,
        };
      })
    );

    return parties;
  },
});

/**
 * Get a party by ID with member count.
 */
export const getParty = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    const party = await ctx.db.get(args.partyId);
    if (!party) return null;
    const template = party.ballotTemplateId ? await ctx.db.get(party.ballotTemplateId) : null

    const memberships = await ctx.db
      .query("partyMembers")
      .filter(q => q.eq(q.field("partyId"), args.partyId))
      .collect();

    const members = await Promise.all(
      memberships.map(async (membership) => {
        const user = await ctx.db.get(membership.userId);
        return {
          userId: membership.userId,
          name: user?.name || user?.email || "Anonymous",
          role: membership.role,
          joinedAt: membership.joinedAt,
        };
      })
    );

    return {
      ...party,
      ballotTemplateName: template?.name,
      memberCount: memberships.length,
      members,
    };
  },
});

/**
 * Get all members of a party.
 */
export const getPartyMembers = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    const memberships = await ctx.db
      .query("partyMembers")
      .filter(q => q.eq(q.field("partyId"), args.partyId))
      .collect();

    const members = await Promise.all(
      memberships.map(async (membership) => {
        const user = await ctx.db.get(membership.userId);
        return {
          userId: membership.userId,
          name: user?.name || user?.email || "Anonymous",
          email: user?.email,
          role: membership.role,
          joinedAt: membership.joinedAt,
        };
      })
    );

    return members;
  },
});

/**
 * Get all ballots for a specific party.
 */
export const getPartyBallots = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    const ballots = await ctx.db
      .query("ballots")
      .filter(q => q.eq(q.field("partyId"), args.partyId))
      .collect();

    // Group by user
    const ballotsByUser: Record<string, any[]> = {};
    for (const ballot of ballots) {
      if (!ballotsByUser[ballot.userId]) {
        ballotsByUser[ballot.userId] = [];
      }
      ballotsByUser[ballot.userId].push({
        categoryId: ballot.categoryId,
        nomineeId: ballot.nomineeId,
        points: ballot.points,
        submittedAt: ballot.submittedAt,
      });
    }

    // Enrich with user details
    const enrichedBallots = await Promise.all(
      Object.entries(ballotsByUser).map(async ([userId, votes]) => {
        const user = await ctx.db.get(userId as any);
        return {
          userId,
          userName: user?.name || user?.email || "Anonymous",
          voteCount: votes.length,
          votes,
        };
      })
    );

    return enrichedBallots;
  },
});

/**
 * Get party scores (leaderboard).
 * Only counts points for categories where winners have been revealed.
 */
export const getPartyScores = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    // Get all revealed categories
    const categories = await ctx.db.query("categories").collect();
    const revealedCategoryIds = new Set(
      categories.filter(c => c.isRevealed).map(c => c._id)
    );

    const ballots = await ctx.db
      .query("ballots")
      .filter(q => 
        q.and(
          q.eq(q.field("partyId"), args.partyId),
          q.neq(q.field("submittedAt"), undefined)
        )
      )
      .collect();

    // Aggregate points by user (only from revealed categories)
    const userScores: Record<string, { name: string; total: number; ballotCount: number }> = {};
    for (const ballot of ballots) {
      // Only count points if the category winner has been revealed
      if (!revealedCategoryIds.has(ballot.categoryId)) continue;
      
      if (!userScores[ballot.userId]) {
        const user = await ctx.db.get(ballot.userId as any);
        userScores[ballot.userId] = {
          name: user?.name || user?.email || "Anonymous",
          total: 0,
          ballotCount: 0,
        };
      }
      userScores[ballot.userId].total += ballot.points;
      userScores[ballot.userId].ballotCount += 1;
    }

    const scores = Object.entries(userScores)
      .map(([userId, data]) => ({
        userId,
        name: data.name,
        totalPoints: data.total,
        ballotCount: data.ballotCount,
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints);

    return scores;
  },
});

/**
 * Get all users who have submitted ballots for a party (even with 0 points).
 */
export const getMyBallotsSummary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const memberships = await ctx.db
      .query("partyMembers")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();

    const legacyCategories = await ctx.db.query("categories").collect();

    const summaries = await Promise.all(
      memberships.map(async (membership) => {
        const party = await ctx.db.get(membership.partyId);
        if (!party) return null;

        const ballots = await ctx.db
          .query("ballots")
          .filter((q) =>
            q.and(
              q.eq(q.field("userId"), userId),
              q.eq(q.field("partyId"), party._id)
            )
          )
          .collect();

        let totalCategories = legacyCategories.length;
        let templateName: string | undefined = undefined;

        if (party.ballotTemplateId) {
          const template = await ctx.db.get(party.ballotTemplateId);
          templateName = template?.name;
          const templateCategories = await ctx.db
            .query("templateCategories")
            .withIndex("byTemplate", (q) => q.eq("templateId", party.ballotTemplateId!))
            .collect();
          totalCategories = templateCategories.length;
        }

        const completed = ballots.filter((b) => !!b.nomineeId && !!b.points).length;
        const lastUpdatedAt = ballots.length
          ? Math.max(...ballots.map((b) => b.submittedAt || 0))
          : party.createdAt;

        return {
          partyId: party._id,
          partyName: party.name,
          templateName,
          completed,
          totalCategories,
          lastUpdatedAt,
          role: membership.role,
        };
      })
    );

    return summaries
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.lastUpdatedAt - a.lastUpdatedAt);
  },
});

export const getPartyBallotStatus = query({
  args: { partyId: v.id("parties") },
  handler: async (ctx, args) => {
    const ballots = await ctx.db
      .query("ballots")
      .filter(q => 
        q.and(
          q.eq(q.field("partyId"), args.partyId),
          q.neq(q.field("submittedAt"), undefined)
        )
      )
      .collect();

    // Group by user and count ballots
    const userBallots: Record<string, { name: string; ballotCount: number; totalPoints: number }> = {};
    for (const ballot of ballots) {
      if (!userBallots[ballot.userId]) {
        const user = await ctx.db.get(ballot.userId as any);
        userBallots[ballot.userId] = {
          name: user?.name || user?.email || "Anonymous",
          ballotCount: 0,
          totalPoints: 0,
        };
      }
      userBallots[ballot.userId].ballotCount += 1;
    }

    const status = Object.entries(userBallots)
      .map(([userId, data]) => ({
        userId,
        name: data.name,
        ballotCount: data.ballotCount,
        totalPoints: data.totalPoints,
      }))
      .sort((a, b) => b.ballotCount - a.ballotCount);

    return status;
  },
});
