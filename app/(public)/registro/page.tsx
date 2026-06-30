import { RegistroForm } from "./registro-form";

export default function RegistroPage({
  searchParams
}: {
  searchParams: { error?: string };
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-12">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Crear cuenta</h1>
        <p className="mt-2 text-sm text-slate-600">
          Regístrate como paciente para reservar tus citas.
        </p>
      </header>
      <RegistroForm error={searchParams.error} />
    </div>
  );
}
