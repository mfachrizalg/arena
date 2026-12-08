"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginValues } from "@/lib/validation/login";
import { login } from "./actions";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "/admin";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // A successful login redirects from the action, so it resolves with no result.
  async function onSubmit(values: LoginValues) {
    const result = await login(values, next);
    if (result) toast.error(result.message);
    else toast.success("Selamat datang kembali");
  }

  return (
    <form onSubmit={(event) => handleSubmit(onSubmit)(event)} noValidate className="mt-8 flex flex-col gap-5">
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <TextField
        id="password"
        label="Kata sandi"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" disabled={isSubmitting} className="h-12 rounded-full font-heading font-semibold">
        {isSubmitting ? "Memproses…" : "Masuk"}
      </Button>
    </form>
  );
}
