"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ApiUrls } from "@/types/api";

const ApiUrlsContext = createContext<ApiUrls | null>(null);

interface ApiUrlsProviderProps {
  urls: ApiUrls;
  children: ReactNode;
}

export function ApiUrlsProvider({ urls, children }: ApiUrlsProviderProps) {
  return <ApiUrlsContext value={urls}>{children}</ApiUrlsContext>;
}

export function useApiUrls(): ApiUrls {
  const urls = useContext(ApiUrlsContext);

  if (urls === null) {
    throw new Error("useApiUrls must be used inside ApiUrlsProvider");
  }

  return urls;
}
