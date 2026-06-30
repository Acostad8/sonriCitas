import { LoginForm } from "./login-form";

export default function LoginPage({
  searchParams
}: {
  searchParams: { redirect?: string; error?: string };
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-12">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-slate-600">
          Accede a tu cuenta de SonriCitas.
        </p>
      </header>
      <LoginForm redirectTo={searchParams.redirect} error={searchParams.error} />
    </div>
  );
}
