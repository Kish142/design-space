import type { Provider } from "../mail.types";

/** Provider marks identify the connected account only. */
export function ProviderLogo({ provider, size = 20 }: { provider: Provider; size?: number }) {
  if (provider === "gmail") return (
    <svg width={size} height={size} viewBox="50 37 92 76" role="img" aria-label="Gmail">
      <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
      <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
      <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
      <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
      <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
    </svg>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="Outlook">
      <rect x="10" y="3" width="19" height="17" rx="2" fill="#28a8ea" />
      <path fill="#50d9ff" d="M19.5 3H27a2 2 0 0 1 2 2v6.5h-9.5z" />
      <path fill="#0364b8" d="M10 11.500h9.500V20H10z" />
      <path fill="#1490df" d="M8 15l11.500 7L31 15v12a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" />
      <rect x="1" y="8" width="17" height="17" rx="2" fill="#0f6cbd" />
      <path fill="#fff" d="M9.500 11.800c-2.800 0-4.600 2-4.600 4.800s1.800 4.700 4.500 4.700c2.800 0 4.600-2 4.600-4.800s-1.700-4.700-4.500-4.700m0 2c1.400 0 2.200 1.100 2.200 2.700s-.8 2.800-2.200 2.800-2.300-1.100-2.300-2.700.9-2.800 2.300-2.800" />
    </svg>
  );
}
