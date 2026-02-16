import { createFileRoute, Link } from "@tanstack/react-router"
import { useAuthActions } from "@convex-dev/auth/react"

export const Route = createFileRoute("/signIn")({
  component: SignInPage,
})

function getSignInErrorMessage(err: unknown) {
  const raw = String((err as any)?.message || "").toLowerCase()

  if (
    raw.includes("invalidsecret") ||
    raw.includes("invalid password") ||
    raw.includes("no account") ||
    raw.includes("not found") ||
    raw.includes("invalid")
  ) {
    return "Invalid email or password"
  }

  return "Sign in failed. Please try again."
}

export default function SignInPage() {
  const { signIn } = useAuthActions()
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const error = document.getElementById("signin-error") as HTMLParagraphElement

    error.style.display = "none"

    try {
      await signIn("password", {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        flow: "signIn",
      })
      window.location.href = "/"
    } catch (err: any) {
      error.textContent = getSignInErrorMessage(err)
      error.style.display = "block"
    }
  }
  
  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-2xl font-bold mb-6 text-center">Sign In</h1>
      <p id="signin-error" className="text-red-500 mb-4" style={{display: "none"}}></p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div>
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <button type="submit" className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700">
          Sign In
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        Don't have an account? <Link to="/signUp" className="text-blue-600 hover:underline">Sign up</Link>
      </p>
    </div>
  )
}
