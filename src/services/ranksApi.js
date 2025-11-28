const RANKS_URL = "https://api.myzenrewards.com/api/ranks";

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
