import { SignInForm } from "@/features/auth/sign-in/ui/sign-in-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center">
        <SignInForm />
      </div>
    </main>
  );
}
