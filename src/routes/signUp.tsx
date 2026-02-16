import { createFileRoute, Link } from "@tanstack/react-router"
import { useAuthActions } from "@convex-dev/auth/react"

export const Route = createFileRoute("/signUp")({
  component: SignUpPage,
})

function getSignUpErrorMessage(err: unknown) {
  const raw = String((err as any)?.message || "").toLowerCase()

  if (raw.includes("already") || raw.includes("exists") || raw.includes("duplicate")) {
    return "That email is already registered"
  }

  if (raw.includes("invalid") || raw.includes("email")) {
    return "Please enter a valid email"
  }

  if (raw.includes("password") && raw.includes("8")) {
    return "Password must be at least 8 characters"
  }

  return "Sign up failed. Please try again."
}

export default function SignUpPage() {
  const { signIn } = useAuthActions()
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const error = document.getElementById("signup-error") as HTMLParagraphElement

    error.style.display = "none"

    try {
      await signIn("password", {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        name: formData.get("name") as string,
        flow: "signUp",
      })
      window.location.href = "/"
    } catch (err: any) {
      error.textContent = getSignUpErrorMessage(err)
      error.style.display = "block"
    }
  }
  
  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-2xl font-bold mb-6 text-center">Sign Up</h1>
      <p id="signup-error" className="text-red-500 mb-4" style={{display: "none"}}></p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            name="name"
            placeholder="Name"
            className="w-full p-2 border rounded"
            required
          />
        </div>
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
            placeholder="Password (min 8 chars)"
            className="w-full p-2 border rounded"
            required
            minLength={8}
          />
        </div>
        <button type="submit" className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700">
          Sign Up
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        Already have an account? <Link to="/signIn" className="text-blue-600 hover:underline">Sign in</Link>
      </p>
    </div>
  )
}
