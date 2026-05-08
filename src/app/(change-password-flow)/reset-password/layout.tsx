import { ResetPasswordFlowLayout } from "@/features/auth/reset-password/ui/reset-password-flow-layout";

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ResetPasswordFlowLayout>{children}</ResetPasswordFlowLayout>;
}
