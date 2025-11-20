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
    import.meta.env.VITE_MLM_DOWNLINE_ENDPOINT) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.VITE_MLM_DOWNLINE_ENDPOINT) ||
  "/api/downline";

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
    console.warn("Failed to build downline API endpoint", error);
    return "https://api.myzenrewards.com/api/downline";
  }
}

const DOWNLINE_URL = buildEndpoint();

export async function fetchDownlineTree(options = {}) {
  const {
    signal,
    userId,
    includeRoot = !userId,
    levelOffset = 0,
    targetRootId = userId ? String(userId) : null,
  } = options;

  const url = new URL(DOWNLINE_URL);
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
      `Downline request failed with status ${response.status}: ${text}`
    );
  }

  const json = await response.json();

  const actualData = normalizeDownlinePayload(json, {
    skipRoot: !includeRoot,
    levelOffset,
    targetRootId,
  });
  return actualData;
}

export function normalizeDownlinePayload(payload, options = {}) {
  const nodes = [];
  const visited = new Set();
  const { skipRoot = false, levelOffset = 0, targetRootId = null } = options;
  let firstNodeId = null;

  function ensureStringId(id) {
    if (id === null || id === undefined) return null;
    return String(id);
  }

  function buildName(user) {
    if (user == null) return "Unknown User";
    if (user.name) return user.name;
    const first = user.first_name || "";
    const last = user.last_name || "";
    const combined = `${first} ${last}`.trim();
    if (combined) return combined;
    if (user.email) return user.email;
    const fallbackId = user.user_id ?? user.id ?? "";
    return `User ${fallbackId}`.trim();
  }

  function buildMetadata(user, childIds) {
    const metrics = user?.current_month_metrics || {};
    const joinedDate =
      user?.joined_date || user?.created_at || user?.metadata?.joined_date;
    return {
      userId: user?.user_id ?? user?.id ?? null,
      email: user?.email || "",
      userType: user?.user_type || null,
      joinedDate,
      status:
        user?.status ||
        user?.current_title ||
        user?.career_title ||
        user?.user_type ||
        null,
      qualifiedRank:
        metrics?.qualified_rank ??
        user?.current_title ??
        user?.career_title ??
        null,
      metrics: {
        mcr: Number(metrics?.mcr ?? 0),
        tr: Number(metrics?.tr ?? 0),
        or: Number(metrics?.or ?? 0),
      },
      directReferrals:
        user?.total_downline_count ??
        (Array.isArray(user?.direct_referees)
          ? user.direct_referees.length
          : childIds.length),
      totalDownline: user?.total_downline_count ?? childIds.length,
      hasDownline:
        Boolean(user?.has_downline) ||
        (Array.isArray(user?.direct_referees) &&
          user.direct_referees.length > 0),
      phone: user?.phone_number ?? null,
    };
  }

  function addNode(user, parentId, level) {
    if (!user) return;
    const rawId = user.user_id ?? user.id;
    const id = ensureStringId(rawId);
    if (!id || visited.has(id)) return;

    visited.add(id);
    if (!firstNodeId) firstNodeId = id;
    const directRefs = Array.isArray(user.direct_referees)
      ? user.direct_referees
      : [];
    const childIds = directRefs
      .map((child) => ensureStringId(child?.user_id ?? child?.id))
      .filter((childId) => childId !== null);

    nodes.push({
      id,
      name: buildName(user),
      parentId: parentId ?? null,
      level: (typeof level === "number" ? level : 0) + levelOffset,
      childrenIds: childIds,
      metadata: buildMetadata(user, childIds),
    });

    directRefs.forEach((child) => addNode(child, id, level + 1));
  }

  const dataSection = payload?.data || {};
  const rootUser = dataSection.user || payload?.user;
  const downline = Array.isArray(dataSection.downline)
    ? dataSection.downline
    : [];

  if (rootUser) {
    const rootWithDownline = {
      ...rootUser,
      direct_referees: downline,
      direct_referees_count:
        dataSection.total_downline_count ??
        rootUser.total_downline_count ??
        downline.length,
      has_downline:
        rootUser.has_downline !== undefined
          ? rootUser.has_downline
          : downline.length > 0,
    };
    addNode(rootWithDownline, null, 0);
  } else if (downline.length > 0) {
    downline.forEach((child) => addNode(child, null, 0));
  }

  const rootIds = nodes
    .filter((node) => node.parentId === null)
    .map((node) => node.id);

  const effectiveRootId = targetRootId || firstNodeId;

  let filteredNodes = nodes;
  let filteredRootIds = rootIds;
  if (skipRoot && effectiveRootId) {
    filteredNodes = nodes.filter((node) => node.id !== effectiveRootId);
    filteredRootIds = filteredNodes
      .filter((node) => node.parentId === null)
      .map((node) => node.id);
  }

  return {
    nodes: filteredNodes,
    rootIds: filteredRootIds,
    rootId: effectiveRootId,
  };
}
