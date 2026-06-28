"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";

function CallbackHandler() {
  const { t } = useLanguage();
  const { setTokensAndFetchUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      const token = searchParams.get("token");
      const refresh = searchParams.get("refresh");
      if (!token || !refresh) throw new Error("Missing auth callback params");
      await setTokensAndFetchUser(token, refresh);
    };
    run()
      .then(() => router.replace("/"))
      .catch(() => setError(t.auth.callbackFailed));
  }, [searchParams, setTokensAndFetchUser, router, t]);

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16 text-center">
      {error ? <p className="text-red-600">{error}</p> : <p className="text-zinc-600">{t.auth.signingIn}</p>}
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense>
      <CallbackHandler />
    </Suspense>
  );
}
