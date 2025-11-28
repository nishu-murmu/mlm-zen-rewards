const DEFAULT_BASE_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    (import.meta.env.VITE_MLM_API_BASE_URL ||
      import.meta.env.VITE_API_BASE_URL)) ||
  (typeof process !== "undefined" &&
    process.env &&
    (process.env.VITE_MLM_API_BASE_URL || process.env.VITE_API_BASE_URL)) ||
  "https://api.myzenrewards.com";

const DEFAULT_ENDPOINT =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_MLM_RANKS_ENDPOINT) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.VITE_MLM_RANKS_ENDPOINT) ||
  "/api/ranks";

function buildEndpoint() {
  try {
    const trimmedBase = DEFAULT_BASE_URL.replace(/\/+$/, "");
    if (/^https?:\/\//i.test(DEFAULT_ENDPOINT)) {
      return DEFAULT_ENDPOINT;
    }
    const normalizedEndpoint = DEFAULT_ENDPOINT.startsWith("/")
      ? DEFAULT_ENDPOINT
      : `/${DEFAULT_ENDPOINT}`;
    return `${trimmedBase}${normalizedEndpoint}`;
  } catch (error) {
    console.warn("Failed to build ranks API endpoint", error);
    return "https://api.myzenrewards.com/api/ranks";
  }
}

const RANKS_URL = buildEndpoint();

export async function fetchRanks(options = {}) {
  const { signal, userId } = options;

  const url = new URL(RANKS_URL);
  if (userId !== undefined && userId !== null && userId !== "") {
    url.searchParams.set("user_id", userId);
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Ranks request failed with status ${response.status}: ${text}`
    );
  }

  const json = await response.json();
  return json;
}
