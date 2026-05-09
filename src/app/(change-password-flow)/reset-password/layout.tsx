import { ResetPasswordFlowLayout } from "@/app/(change-password-flow)/reset-password/_components/reset-password-flow-layout";

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ResetPasswordFlowLayout>{children}</ResetPasswordFlowLayout>;
}
