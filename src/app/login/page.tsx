import { SignInForm } from "@/app/login/_components/sign-in-form";
import Image from "next/image";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex h-16 items-center justify-center bg-background px-4">
        <Image
          alt="TemboPlus"
          className="dark:brightness-0 dark:invert"
          height={30}
          priority
          src="/logo-horiz.png"
          width={150}
          style={{ filter: "brightness(0)" }}
        />
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center px-4 py-8 sm:px-6">
        <SignInForm />
      </div>
    </main>
  );
}
