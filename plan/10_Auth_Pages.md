# 10_Auth_Pages.md

## Sign In Page

Create `src/routes/sign-in.tsx`:

```tsx
import { signIn } from "better-auth/react";
import { Button } from "@/components/ui/button";

export default function SignIn() {
  return (
    <div className="container mx-auto py-16 max-w-md">
      <h1 className="text-2xl font-bold mb-6">Sign In</h1>
      <Button
        onClick={async () => {
          await signIn.social({
            provider: "github",
            callbackURL: "/",
          });
        }}
        className="w-full"
      >
        Sign in with GitHub
      </Button>
    </div>
  );
}
```

## Update Header

Modify `src/components/Header.tsx`:

```tsx
import { useUser, signOut } from "better-auth/react";

export default function Header() {
  const { data: user } = useUser();

  return (
    <header className="header">
      <nav className="nav">{/* ... */}</nav>
      <div>
        {user ? (
          <div className="user-menu">
            <img src={user.image} alt={user.name} className="avatar" />
            <span>{user.name}</span>
            <button onClick={() => signOut()}>Sign Out</button>
          </div>
        ) : (
          <Link to="/sign-in">Sign In</Link>
        )}
      </div>
    </header>
  );
}
```
