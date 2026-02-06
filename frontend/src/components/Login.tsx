import { LoginForm } from "./login-form";

interface LoginProps {
  onLogin: (user: any, role: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-slate-50 p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-3xl">
        <LoginForm onLogin={onLogin} />
      </div>
    </div>
  );
}
