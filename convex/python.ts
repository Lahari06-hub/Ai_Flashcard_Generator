"use node";

import { action, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

export const processDocument = internalAction({
  args: {
    documentId: v.id("documents"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; flashcardsCount: number }> => {
    try {
      // Get document info
      const document = await ctx.runQuery(internal.documents.getDocumentInternal, {
        documentId: args.documentId,
      });

      if (!document) {
        throw new Error("Document not found");
      }

      // Get file from storage
      const fileUrl = await ctx.storage.getUrl(document.fileId);
      if (!fileUrl) {
        throw new Error("File not found in storage");
      }

      // Download and extract text from file
      const response = await fetch(fileUrl);
      const fileBuffer = await response.arrayBuffer();
      
      // For now, we'll simulate text extraction
      // In a real implementation, you'd use libraries like pdf-parse, mammoth, etc.
      let extractedText = "";
      
      if (document.fileName.toLowerCase().endsWith('.pdf')) {
        // Simulate PDF text extraction
        extractedText = "This is extracted text from PDF. In a real implementation, use pdf-parse library.";
      } else if (document.fileName.toLowerCase().endsWith('.docx') || document.fileName.toLowerCase().endsWith('.doc')) {
        // Simulate DOC text extraction
        extractedText = "This is extracted text from DOC. In a real implementation, use mammoth library.";
      } else {
        // For text files
        extractedText = new TextDecoder().decode(fileBuffer);
      }

      // Generate flashcards using AI
      const flashcardsResponse = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an expert educator who creates high-quality flashcards. Generate 10-15 flashcards based on the provided text. 
            
            Return your response as a JSON array with this exact format:
            [
              {
                "question": "Clear, specific question",
                "answer": "Concise, accurate answer",
                "difficulty": "easy|medium|hard"
              }
            ]
            
            Guidelines:
            - Create questions that test understanding, not just memorization
            - Include a mix of difficulty levels
            - Keep questions clear and answers concise
            - Focus on key concepts and important details
            - Ensure answers are factually correct`
          },
          {
            role: "user",
            content: `Generate flashcards from this text:\n\n${extractedText.slice(0, 4000)}`
          }
        ],
        temperature: 0.7,
      });

      const flashcardsContent = flashcardsResponse.choices[0].message.content;
      if (!flashcardsContent) {
        throw new Error("No flashcards generated");
      }

      // Parse the JSON response
      let flashcardsData;
      try {
        flashcardsData = JSON.parse(flashcardsContent);
      } catch (error) {
        // If JSON parsing fails, try to extract JSON from the response
        const jsonMatch = flashcardsContent.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          flashcardsData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("Failed to parse flashcards response");
        }
      }

      // Save flashcards to database
      const savedFlashcards: string[] = [];
      for (const flashcard of flashcardsData) {
        const flashcardId: string = await ctx.runMutation(internal.documents.saveFlashcard, {
          documentId: args.documentId,
          question: flashcard.question,
          answer: flashcard.answer,
          difficulty: flashcard.difficulty || "medium",
        });
        savedFlashcards.push(flashcardId);
      }

      // Update document status
      await ctx.runMutation(internal.documents.updateDocumentStatus, {
        documentId: args.documentId,
        status: "completed",
      });

      return {
        success: true,
        flashcardsCount: savedFlashcards.length,
      };

    } catch (error) {
      console.error("Error processing document:", error);
      
      // Update document status to failed
      await ctx.runMutation(internal.documents.updateDocumentStatus, {
        documentId: args.documentId,
        status: "failed",
      });

      throw error;
    }
  },
});
