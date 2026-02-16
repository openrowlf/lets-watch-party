import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  // Application tables
  ballotTemplates: defineTable({
    name: v.string(),
    slug: v.string(),
    awardShow: v.optional(v.string()),
    year: v.optional(v.number()),
    isActive: v.boolean(),
    createdAt: v.number(),
  }).index("bySlug", ["slug"]).index("byActive", ["isActive"]),

  templateCategories: defineTable({
    templateId: v.id("ballotTemplates"),
    name: v.string(),
    displayOrder: v.number(),
  }).index("byTemplate", ["templateId"]),

  templateNominees: defineTable({
    templateCategoryId: v.id("templateCategories"),
    name: v.string(),
    movie: v.string(),
    imageUrl: v.optional(v.string()),
    isWinner: v.optional(v.boolean()),
  }).index("byTemplateCategory", ["templateCategoryId"]),

  parties: defineTable({
    name: v.string(),
    createdBy: v.id("users"),
    inviteCode: v.string(),
    ballotTemplateId: v.optional(v.id("ballotTemplates")),
    createdAt: v.number(),
  }).index("byInviteCode", ["inviteCode"]),
  
  partyMembers: defineTable({
    partyId: v.id("parties"),
    userId: v.id("users"),
    role: v.string(),
    joinedAt: v.number(),
  }).index("byParty", ["partyId"]).index("byUser", ["userId"]).index("byUserAndParty", ["userId", "partyId"]),
  
  categories: defineTable({
    name: v.string(),
    displayOrder: v.number(),
    isRevealed: v.optional(v.boolean()),
  }).index("byOrder", ["displayOrder"]),
  
  nominees: defineTable({
    categoryId: v.id("categories"),
    name: v.string(),
    movie: v.string(),
    imageUrl: v.optional(v.string()),
  }).index("byCategory", ["categoryId"]),
  
  ballots: defineTable({
    userId: v.id("users"),
    partyId: v.optional(v.id("parties")),
    categoryId: v.union(v.id("categories"), v.id("templateCategories")),
    nomineeId: v.union(v.id("nominees"), v.id("templateNominees")),
    points: v.number(),
    submittedAt: v.number(),
  }).index("byUser", ["userId"]).index("byParty", ["partyId"]).index("byUserAndCategory", ["userId", "categoryId"]),
  
  winners: defineTable({
    categoryId: v.id("categories"),
    nomineeId: v.id("nominees"),
  }).index("byCategory", ["categoryId"]),
});
