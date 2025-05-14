import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authService } from "@/api/services/auth";
import { LoginData, RegisterData } from "@/api/types/auth.types";

const AUTH_KEYS = {
  all: ["auth"] as const,
  profile: () => [...AUTH_KEYS.all, "profile"] as const,
  tokenValidity: () => [...AUTH_KEYS.all, "tokenValidity"] as const,
};

export const useValidateToken = () => {
  return useQuery({
    queryKey: AUTH_KEYS.tokenValidity(),
    queryFn: () => authService.validateToken(),
    refetchOnWindowFocus: false,
    enabled: !!localStorage.getItem("token"),
    placeholderData: (prev) => prev,
  });
};

export const useProfile = () => {
  return useQuery({
    queryKey: AUTH_KEYS.profile(),
    queryFn: () => authService.getProfile(),
    enabled: !!localStorage.getItem("token"),
    refetchOnWindowFocus: false,
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginData) => authService.login(credentials),
    onSuccess: (response) => {
      if (response.data?.token) {
        localStorage.setItem("token", response.data.token);

        queryClient.invalidateQueries({ queryKey: AUTH_KEYS.profile() });
        queryClient.invalidateQueries({ queryKey: AUTH_KEYS.tokenValidity() });
      }
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RegisterData) => {
      // First register the user
      const registerResponse = await authService.register(data);

      console.log("Register response:", registerResponse);

      // If registration is successful and we have the credentials, auto-login
      if (registerResponse.status === "success") {
        try {
          // Auto-login with the same credentials
          const loginData: LoginData = {
            email: data.email,
            password: data.password,
          };

          const loginResponse = await authService.login(loginData);
          console.log("Auto-login response:", loginResponse);

          if (loginResponse.data?.token) {
            // Set the token in localStorage
            localStorage.setItem("token", loginResponse.data.token);

            // Invalidate queries to refetch relevant data
            queryClient.invalidateQueries({ queryKey: AUTH_KEYS.profile() });
            queryClient.invalidateQueries({
              queryKey: AUTH_KEYS.tokenValidity(),
            });

            return {
              registerResponse,
              loginResponse,
              autoLoginSuccess: true,
            };
          }

          return {
            registerResponse,
            autoLoginSuccess: false,
          };
        } catch (error) {
          console.error("Auto-login failed:", error);
          return {
            registerResponse,
            autoLoginSuccess: false,
          };
        }
      }

      return {
        registerResponse,
        autoLoginSuccess: false,
      };
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      localStorage.removeItem("token");

      // Reset auth-related queries
      queryClient.setQueryData(AUTH_KEYS.profile(), null);
      queryClient.setQueryData(AUTH_KEYS.tokenValidity(), false);
    },
    onSettled: () => {
      localStorage.removeItem("token");
    },
  });
};
