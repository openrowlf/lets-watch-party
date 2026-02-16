import { convexAuth, getAuthUserId, signInViaProvider, retrieveAccount, modifyAccountCredentials } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { mutation, query } from "./_generated/server"
import { v } from "convex/values"
import { ConvexError } from "convex/values"

const passwordProvider = Password({
  profile: (params) => ({
    email: String(params.email ?? ""),
    ...(params.name ? { name: String(params.name).trim() } : {}),
  }),
})

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [passwordProvider],
});

export { getAuthUserId };

export const signUp = mutation({
  args: {
    email: v.string(),
    password: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const result = await signInViaProvider(ctx, passwordProvider, {
        params: {
          email: args.email,
          password: args.password,
          name: args.name,
          flow: "signUp",
        },
        calledBy: "auth:signUp",
      } as any)
      return result
    } catch (e: any) {
      if (e.message?.includes("already exists")) {
        throw new ConvexError("Email already registered")
      }
      throw e
    }
  },
})

export const signInUser = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const result = await signInViaProvider(ctx, passwordProvider, {
      params: {
        email: args.email,
        password: args.password,
        flow: "signIn",
      },
      calledBy: "auth:signInUser",
    } as any)
    return result
  },
})

export const getUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) return null

    return await ctx.db.get(userId)
  },
})

export const updateProfileName = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) {
      throw new ConvexError("Not authenticated")
    }

    const cleanName = args.name.trim()
    if (!cleanName) {
      throw new ConvexError("Name is required")
    }

    await ctx.db.patch(userId, { name: cleanName })
    return { ok: true }
  },
})

export const updatePassword = mutation({
  args: {
    currentPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new ConvexError("Not authenticated")

    const user = await ctx.db.get(userId)
    if (!user?.email) throw new ConvexError("No email found for user")

    if (args.newPassword.length < 8) {
      throw new ConvexError("New password must be at least 8 characters")
    }

    try {
      await retrieveAccount(ctx, {
        provider: "password",
        account: { id: user.email, secret: args.currentPassword },
      })
    } catch {
      throw new ConvexError("Current password is incorrect")
    }

    await modifyAccountCredentials(ctx, {
      provider: "password",
      account: { id: user.email, secret: args.newPassword },
    })

    return { ok: true }
  },
})
