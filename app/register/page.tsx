"use client";
import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    toast.error('Cadastro desativado. Entre em contato com o administrador.');
    const timeout = setTimeout(() => {
      router.replace('/login');
    }, 1500);

    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gymDark px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <Link href="/" className="inline-block">
          <Image
            src="/Diego Razolli Fit.png"
            alt="Razolli Fit"
            width={200}
            height={70}
            className="mx-auto object-contain"
            priority
          />
        </Link>

        <div className="bg-gradient-to-br from-gymGray-800/80 to-gymGray-700/80 backdrop-blur-lg border border-gymGray-600/40 rounded-2xl p-8 space-y-3">
          <h1 className="text-2xl font-bold text-white">Cadastro desativado</h1>
          <p className="text-gray-300 text-sm">
            No momento, apenas usuários já cadastrados podem acessar a plataforma.
          </p>
          <p className="text-gray-400 text-sm">
            Você será redirecionado para a tela de login em instantes.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-lime-500 to-lime-600 text-black font-semibold px-6 py-3 rounded-xl hover:from-lime-400 hover:to-lime-500 transition-all duration-200"
          >
            Ir para o login
          </Link>
        </div>
      </div>
    </div>
  );
}