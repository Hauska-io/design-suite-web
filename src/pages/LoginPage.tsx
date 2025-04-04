import { LoginForm } from "@/components/auth/LoginForm";

export function LoginPage({
  setIsAuthenticated,
}: {
  setIsAuthenticated: (isAuthenticated: boolean) => void;
}) {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-12rem)] py-8">
      <LoginForm setIsAuthenticated={setIsAuthenticated} />
    </div>
  );
}
