import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

/**
 * Get or create user by name (simple auth).
 * Uses Better Auth user ID.
 */
export const getOrCreateUser = mutation({
  args: { 
    name: v.string(),
    email: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    
    if (!authUserId) {
      throw new Error("Not authenticated");
    }

    // Check if user with this auth ID already exists
    const existing = await ctx.db
      .query("users")
      .filter(q => q.eq(q.field("email"), args.email || `${authUserId}@auth.local`))
      .first();

    if (existing) {
      return existing._id;
    }

    // Create new user linked to Better Auth
    return await ctx.db.insert("users", {
      email: args.email || `${authUserId}@auth.local`,
      name: args.name,
      createdAt: Date.now(),
    });
  },
});

/**
 * Create a new party.
 */
export const createParty = mutation({
  args: {
    name: v.string(),
    ballotTemplateId: v.optional(v.id("ballotTemplates")),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    
    if (!authUserId) {
      throw new Error("Not authenticated");
    }

    let inviteCode = generateInviteCode();
    // Make sure code is unique
    let existing = await ctx.db
      .query("parties")
      .filter(q => q.eq(q.field("inviteCode"), inviteCode))
      .first();
    while (existing) {
      inviteCode = generateInviteCode();
      existing = await ctx.db
        .query("parties")
        .filter(q => q.eq(q.field("inviteCode"), inviteCode))
        .first();
    }

    if (args.ballotTemplateId) {
      const template = await ctx.db.get(args.ballotTemplateId)
      if (!template) {
        throw new Error("Invalid ballot template")
      }
    }

    const partyId = await ctx.db.insert("parties", {
      name: args.name,
      createdBy: authUserId, // Better Auth user ID
      inviteCode,
      ballotTemplateId: args.ballotTemplateId,
      createdAt: Date.now(),
    });

    // Add creator as owner member
    await ctx.db.insert("partyMembers", {
      partyId,
      userId: authUserId, // Better Auth user ID
      role: "owner",
      joinedAt: Date.now(),
    });

    return { partyId, inviteCode };
  },
});

/**
 * Update party name (owner only).
 */
export const updateParty = mutation({
  args: {
    partyId: v.id("parties"),
    name: v.string(),
    ballotTemplateId: v.optional(v.id("ballotTemplates")),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId) throw new Error("Not authenticated");

    const party = await ctx.db.get(args.partyId);
    if (!party) throw new Error("Party not found");
    if (party.createdBy !== authUserId) throw new Error("Only the party owner can edit this party");

    const cleanName = args.name.trim();
    if (!cleanName) throw new Error("Party name is required");

    const patch: any = { name: cleanName };

    if (args.ballotTemplateId && args.ballotTemplateId !== party.ballotTemplateId) {
      const template = await ctx.db.get(args.ballotTemplateId);
      if (!template) throw new Error("Invalid ballot template");

      const existingBallots = await ctx.db
        .query("ballots")
        .filter((q) => q.eq(q.field("partyId"), args.partyId))
        .collect();

      if (existingBallots.length > 0) {
        throw new Error("Cannot change template after ballots have been submitted");
      }

      patch.ballotTemplateId = args.ballotTemplateId;
    }

    await ctx.db.patch(args.partyId, patch);
    return { success: true };
  },
});

/**
 * Delete a party and related records (owner only).
 */
export const deleteParty = mutation({
  args: {
    partyId: v.id("parties"),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId) throw new Error("Not authenticated");

    const party = await ctx.db.get(args.partyId);
    if (!party) throw new Error("Party not found");
    if (party.createdBy !== authUserId) throw new Error("Only the party owner can delete this party");

    const memberships = await ctx.db
      .query("partyMembers")
      .filter((q) => q.eq(q.field("partyId"), args.partyId))
      .collect();

    const ballots = await ctx.db
      .query("ballots")
      .filter((q) => q.eq(q.field("partyId"), args.partyId))
      .collect();

    for (const m of memberships) await ctx.db.delete(m._id);
    for (const b of ballots) await ctx.db.delete(b._id);
    await ctx.db.delete(args.partyId);

    return { success: true, membershipsDeleted: memberships.length, ballotsDeleted: ballots.length };
  },
});

/**
 * Set winner for a template category.
 */
export const setTemplateCategoryWinner = mutation({
  args: {
    templateCategoryId: v.id("templateCategories"),
    templateNomineeId: v.id("templateNominees"),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId) throw new Error("Not authenticated");

    const category = await ctx.db.get(args.templateCategoryId);
    const nominee = await ctx.db.get(args.templateNomineeId);
    if (!category || !nominee) throw new Error("Category or nominee not found");
    if (nominee.templateCategoryId !== category._id) {
      throw new Error("Nominee does not belong to category");
    }

    const nominees = await ctx.db
      .query("templateNominees")
      .withIndex("byTemplateCategory", (q) => q.eq("templateCategoryId", category._id))
      .collect();

    for (const n of nominees) {
      await ctx.db.patch(n._id, { isWinner: n._id === nominee._id });
    }

    return { success: true };
  },
});

export const joinParty = mutation({
  args: {
    inviteCode: v.string(),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    
    if (!authUserId) {
      throw new Error("Not authenticated");
    }

    const party = await ctx.db
      .query("parties")
      .filter(q => q.eq(q.field("inviteCode"), args.inviteCode.toUpperCase()))
      .first();

    if (!party) {
      throw new Error("Invalid invite code");
    }

    // Check if already a member
    const existingMember = await ctx.db
      .query("partyMembers")
      .filter(q => 
        q.and(
          q.eq(q.field("partyId"), party._id),
          q.eq(q.field("userId"), authUserId)
        )
      )
      .first();

    if (existingMember) {
      return { partyId: party._id, alreadyMember: true };
    }

    await ctx.db.insert("partyMembers", {
      partyId: party._id,
      userId: authUserId, // Better Auth user ID
      role: "member",
      joinedAt: Date.now(),
    });

    return { partyId: party._id, alreadyMember: false };
  },
});

/**
 * Submit a ballot with votes for a category.
 */
export const submitVote = mutation({
  args: {
    categoryId: v.union(v.id("categories"), v.id("templateCategories")),
    nomineeId: v.union(v.id("nominees"), v.id("templateNominees")),
    points: v.number(),
    partyId: v.optional(v.id("parties")),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    
    if (!authUserId) {
      throw new Error("Not authenticated");
    }

    const ballotId = await ctx.db.insert("ballots", {
      userId: authUserId, // Better Auth user ID
      partyId: args.partyId,
      categoryId: args.categoryId,
      nomineeId: args.nomineeId,
      points: args.points,
      submittedAt: Date.now(),
    });

    return { success: true, ballotId };
  },
});

/**
 * Submit an entire ballot with all category picks.
 */
export const submitBallot = mutation({
  args: {
    votes: v.array(v.object({
      categoryId: v.union(v.id("categories"), v.id("templateCategories")),
      nomineeId: v.union(v.id("nominees"), v.id("templateNominees")),
      points: v.number(),
    })),
    partyId: v.optional(v.id("parties")),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    
    if (!authUserId) {
      throw new Error("Not authenticated");
    }

    const results: { categoryId: string; ballotId: any }[] = [];

    for (const vote of args.votes) {
      const existingBallot = await ctx.db
        .query("ballots")
        .filter((q) => 
          q.and(
            q.eq(q.field("userId"), authUserId),
            q.eq(q.field("categoryId"), vote.categoryId)
          )
        )
        .first();

      let ballotId;
      if (existingBallot) {
        await ctx.db.patch(existingBallot._id, {
          nomineeId: vote.nomineeId,
          points: vote.points,
          submittedAt: Date.now(),
        });
        ballotId = existingBallot._id;
      } else {
        ballotId = await ctx.db.insert("ballots", {
          userId: authUserId, // Better Auth user ID
          partyId: args.partyId,
          categoryId: vote.categoryId,
          nomineeId: vote.nomineeId,
          points: vote.points,
          submittedAt: Date.now(),
        });
      }

      results.push({ categoryId: vote.categoryId, ballotId });
    }

    return { success: true, votesSubmitted: results.length };
  },
});

/**
 * Clear all votes for the current user (reset ballot).
 */
export const clearBallot = mutation({
  args: {},
  handler: async (ctx) => {
    const authUserId = await getAuthUserId(ctx);
    
    if (!authUserId) {
      throw new Error("Not authenticated");
    }

    const ballots = await ctx.db
      .query("ballots")
      .filter((q) => q.eq(q.field("userId"), authUserId))
      .collect();

    for (const ballot of ballots) {
      await ctx.db.delete(ballot._id);
    }

    return { success: true, votesDeleted: ballots.length };
  },
});
