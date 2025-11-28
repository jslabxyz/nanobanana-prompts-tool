import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getCategoryBySlug(input.slug);
      }),
  }),

  prompts: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPrompts();
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getPromptById(input.id);
      }),
    getByCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPromptsByCategory(input.categoryId);
      }),
    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchPrompts(input.query);
      }),
    create: protectedProcedure
      .input(z.object({
        categoryId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        prompt: z.string(),
        imageUrl: z.string().optional(),
        isPublic: z.number().default(1),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.insertPrompt({
          ...input,
          userId: ctx.user.id,
        });
      }),
    myPrompts: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPrompts(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
