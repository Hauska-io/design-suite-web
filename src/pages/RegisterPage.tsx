import { RegisterForm } from "@/components/auth/RegisterForm";

export function RegisterPage({
  setIsAuthenticated,
}: {
  setIsAuthenticated: (isAuthenticated: boolean) => void;
}) {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-12rem)] py-8">
      <RegisterForm setIsAuthenticated={setIsAuthenticated} />
    </div>
  );
}
