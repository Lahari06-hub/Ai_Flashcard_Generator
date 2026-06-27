import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  documents: defineTable({
    userId: v.id("users"),
    fileName: v.string(),
    fileId: v.id("_storage"),
    uploadedAt: v.number(),
    status: v.union(v.literal("processing"), v.literal("completed"), v.literal("failed")),
  }).index("by_user", ["userId"]),

  flashcards: defineTable({
    userId: v.id("users"),
    documentId: v.id("documents"),
    question: v.string(),
    answer: v.string(),
    difficulty: v.union(v.literal("easy"), v.literal("medium"), v.literal("hard")),
    createdAt: v.number(),
  }).index("by_document", ["documentId"])
   .index("by_user", ["userId"]),

  flashcardSets: defineTable({
    userId: v.id("users"),
    documentId: v.id("documents"),
    title: v.string(),
    description: v.optional(v.string()),
    totalCards: v.number(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
