import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { categories } from "./data/ballot_2026";
import { oscars2026Template } from "./data/oscars_2026_template";
import { goldenGlobes2026Template } from "./data/golden_globes_2026_template";

/**
 * Seed the database with Oscars categories and nominees.
 * Run this mutation to populate or reset the ballot data.
 * 
 * Usage:
 *   npx convex run dev db:seed
 */
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    // Clear existing categories and nominees
    const existingCategories = await ctx.db.query("categories").collect();
    for (const category of existingCategories) {
      await ctx.db.delete(category._id);
    }

    const existingNominees = await ctx.db.query("nominees").collect();
    for (const nominee of existingNominees) {
      await ctx.db.delete(nominee._id);
    }

    // Insert categories and their nominees
    for (const category of categories) {
      const categoryId = await ctx.db.insert("categories", {
        name: category.name,
        displayOrder: category.displayOrder,
        isRevealed: false, // Winners not revealed until ceremony
      });

      for (const nominee of category.nominees) {
        await ctx.db.insert("nominees", {
          categoryId,
          name: nominee.name,
          movie: nominee.movie,
          imageUrl: nominee.imageUrl,
        });
      }
    }

    return {
      success: true,
      categoriesCreated: categories.length,
      nomineesCreated: categories.reduce((sum, cat) => sum + cat.nominees.length, 0),
    };
  },
});

/**
 * Reset all ballots (for a new voting round).
 * Keeps categories and nominees, clears all user votes.
 */
export const seedBallotTemplateOscars2026 = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("ballotTemplates")
      .withIndex("bySlug", (q) => q.eq("slug", oscars2026Template.slug))
      .first();

    if (existing) {
      return { success: true, templateId: existing._id, created: false };
    }

    const templateId = await ctx.db.insert("ballotTemplates", {
      name: oscars2026Template.name,
      slug: oscars2026Template.slug,
      awardShow: oscars2026Template.awardShow,
      year: oscars2026Template.year,
      isActive: true,
      createdAt: Date.now(),
    });

    let categoryCount = 0;
    let nomineeCount = 0;

    for (const category of oscars2026Template.categories) {
      const templateCategoryId = await ctx.db.insert("templateCategories", {
        templateId,
        name: category.name,
        displayOrder: category.displayOrder,
      });
      categoryCount += 1;

      for (const nominee of category.nominees) {
        await ctx.db.insert("templateNominees", {
          templateCategoryId,
          name: nominee.name,
          movie: nominee.movie,
        });
        nomineeCount += 1;
      }
    }

    return {
      success: true,
      created: true,
      templateId,
      categoriesCreated: categoryCount,
      nomineesCreated: nomineeCount,
    };
  },
});

export const seedBallotTemplateGoldenGlobes2026Film = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("ballotTemplates")
      .withIndex("bySlug", (q) => q.eq("slug", goldenGlobes2026Template.slug))
      .first();

    if (existing) {
      return { success: true, templateId: existing._id, created: false };
    }

    const templateId = await ctx.db.insert("ballotTemplates", {
      name: goldenGlobes2026Template.name,
      slug: goldenGlobes2026Template.slug,
      awardShow: goldenGlobes2026Template.awardShow,
      year: goldenGlobes2026Template.year,
      isActive: true,
      createdAt: Date.now(),
    });

    let categoryCount = 0;
    let nomineeCount = 0;
    let winnerCount = 0;

    for (const category of goldenGlobes2026Template.categories) {
      const templateCategoryId = await ctx.db.insert("templateCategories", {
        templateId,
        name: category.name,
        displayOrder: category.displayOrder,
      });
      categoryCount += 1;

      for (const nominee of category.nominees) {
        await ctx.db.insert("templateNominees", {
          templateCategoryId,
          name: nominee.name,
          movie: nominee.movie,
          isWinner: nominee.isWinner,
        });
        nomineeCount += 1;
        if (nominee.isWinner) winnerCount += 1;
      }
    }

    return {
      success: true,
      created: true,
      templateId,
      categoriesCreated: categoryCount,
      nomineesCreated: nomineeCount,
      winnersMarked: winnerCount,
    };
  },
});

export const removeBallotTemplateBySlug = mutation({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    const template = await ctx.db
      .query("ballotTemplates")
      .withIndex("bySlug", (q) => q.eq("slug", args.slug))
      .first();

    if (!template) return { success: true, removed: false, reason: "not-found" };

    const linkedParties = await ctx.db
      .query("parties")
      .filter((q) => q.eq(q.field("ballotTemplateId"), template._id))
      .collect();

    if (linkedParties.length > 0) {
      throw new Error(`Cannot remove template in use by ${linkedParties.length} parties`);
    }

    const categories = await ctx.db
      .query("templateCategories")
      .withIndex("byTemplate", (q) => q.eq("templateId", template._id))
      .collect();

    for (const category of categories) {
      const nominees = await ctx.db
        .query("templateNominees")
        .withIndex("byTemplateCategory", (q) => q.eq("templateCategoryId", category._id))
        .collect();
      for (const nominee of nominees) {
        await ctx.db.delete(nominee._id);
      }
      await ctx.db.delete(category._id);
    }

    await ctx.db.delete(template._id);

    return {
      success: true,
      removed: true,
      templateId: template._id,
      categoriesDeleted: categories.length,
    };
  },
});

export const resetBallots = mutation({
  args: {},
  handler: async (ctx) => {
    const ballots = await ctx.db.query("ballots").collect();
    for (const ballot of ballots) {
      await ctx.db.delete(ballot._id);
    }

    return { success: true, ballotsDeleted: ballots.length };
  },
});

/**
 * Reveal winners for a category (admin only in production).
 */
export const revealCategory = mutation({
  args: { 
    categoryId: v.id("categories"),
    winnerNomineeId: v.id("nominees"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.categoryId, { isRevealed: true });
    
    await ctx.db.insert("winners", {
      categoryId: args.categoryId,
      nomineeId: args.winnerNomineeId,
      announcedAt: Date.now(),
    });

    return { success: true };
  },
});
