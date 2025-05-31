import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/contexts/AuthContext";
import { useLogin } from "@/hooks/useAuth";
import { toast } from "sonner";
import { trackAuth } from "@/lib/vercelAnalytics";

export function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: login, isPending: loading } = useLogin();
  const { setAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    const tokenExpiredError = sessionStorage.getItem("tokenExpiredError");
    if (tokenExpiredError) {
      toast.error(tokenExpiredError);
      sessionStorage.removeItem("tokenExpiredError");
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    login(
      {
        email: formData.email,
        password: formData.password,
      },
      {
        onSuccess: (response) => {
          if (response.status === "error") {
            toast.error(response.message || "Login failed");
            return;
          }

          if (response.data?.token) {
            localStorage.setItem("token", response.data.token);

            setAuthenticated(true);

            trackAuth.login();

            toast.success("Login successful");
            navigate("/");
          }
        },
        onError: (error: any) => {
          toast.error(error.message || "Login failed. Please try again.");
        },
      }
    );
  };

  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-12rem)] py-8">
      <div className="w-full max-w-md mx-auto space-y-5 border rounded-lg p-6 bg-slate-50 dark:bg-card">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome Back
          </h1>
          <p className="text-sm text-muted-foreground">
            Please login to your account
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Email"
              className="bg-background"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="bg-background"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">
            Don't have an account yet?{" "}
          </span>
          <a
            onClick={() => navigate("/register")}
            className="text-primary hover:underline cursor-pointer"
          >
            Register here
          </a>
        </div>
      </div>
    </div>
  );
}
