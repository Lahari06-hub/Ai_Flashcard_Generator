import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

export const generateFlashcards = action({
  args: {
    documentId: v.id("documents"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; flashcardsCount: number }> => {
    // This will be implemented as a Python action
    const result: { success: boolean; flashcardsCount: number } = await ctx.runAction(internal.python.processDocument, {
      documentId: args.documentId,
    });
    
    return result;
  },
});

export const getFlashcardsByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    // Verify user owns the document
    const document = await ctx.db.get(args.documentId);
    if (!document || document.userId !== userId) {
      return [];
    }

    return await ctx.db
      .query("flashcards")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .collect();
  },
});

export const getUserFlashcards = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("flashcards")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const createFlashcardSet = mutation({
  args: {
    documentId: v.id("documents"),
    title: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Count flashcards for this document
    const flashcards = await ctx.db
      .query("flashcards")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .collect();

    return await ctx.db.insert("flashcardSets", {
      userId,
      documentId: args.documentId,
      title: args.title,
      description: args.description,
      totalCards: flashcards.length,
      createdAt: Date.now(),
    });
  },
});

export const getUserFlashcardSets = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("flashcardSets")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});
