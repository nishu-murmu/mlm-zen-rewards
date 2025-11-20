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
  const { signal } = options;
  const myHeaders = new Headers();
  myHeaders.append(
    "Authorization",
    "Bearer 2147|n46kopqRzTD336NjSqnlrPRvRBex51xtS5Dwb956"
  );
  myHeaders.append(
    "Cookie",
    "XSRF-TOKEN=eyJpdiI6IkhFdHp5R2ZWektiL2JkU3ZxOVE0OWc9PSIsInZhbHVlIjoiSmhjcEd2N1VsWXh1N2xhVlp0ZkVVQzhqek9uQjI5cHgwRXh4TlBUVE1vSWVZcTdRSmY3c0EyemphQWRDK05yZ2V1NCtYc09BWWpJdWUxOFB0MVJzK2d4Z2VhOGEwdS80eXJvY1cyNzFUUEtNNFg3SGw5V1F1TklUVzdHNzN6aDciLCJtYWMiOiI1NTVkZjg3ODc2NTY0YmE1ZTU5YTZlMDI2YWVkMjM0ZjIwNGU2Mzc2NDc4MWFmM2EzMzNmNTVlZjViOGU3ZDk5IiwidGFnIjoiIn0%3D; ins_sess=eyJpdiI6Iml1OXdkMVo4TTJuMVhXRFAyelplMUE9PSIsInZhbHVlIjoiMG9zUGZydXdCS0hoS213K3d2RU5LRWZ1REF6MktJOTllNjFCRkdYNERLZzFBZldGclArUE4yRmRBV2cyRkRLMkZFS0F2Y3RjL1N5eXlzUkw1TVFZa3RLV1pKaVVCc21jblZxSTkzN0V3a2pkODJDTlZ6OENJV094dVlrYk50QmMiLCJtYWMiOiIzNTlkNmM1N2YxZTI0MzE5YThlNDM5NjY0NzJkZjkzMGU3YTA0MzlhOTk0NTkyMTA3ZWMwMzlmMTgxZjg4MmFmIiwidGFnIjoiIn0%3D; loc_address=eyJpdiI6IkI4WTJQSGh5Y1pLTlRXcWRPZzVkNnc9PSIsInZhbHVlIjoiL003cHdlUFRJWjRFWFdhOTFGVXdZcG9wYTVQNUlOT1FoOUJCOU5maUJWZ1hBVEd5OFFBZkZRVXJ6QWJPVlZWbzZiTTZ4V1IvMmljTi9vUUtsaHAwTWc9PSIsIm1hYyI6IjI1ZGFjNWVmNWJiOWI1NzE0MDQ4Y2VjMThmODRkMjA3MDNiM2FkNmIxMDA2YTQzOTBlZjRlZTI3YWQ2Y2E0NGYiLCJ0YWciOiIifQ%3D%3D; loc_country_code=eyJpdiI6IjIyTjRHd1J2ZC9aZGNjWFZMN2N3eVE9PSIsInZhbHVlIjoiSURnUzZzYWtHeDNYVFVvTHBrU2ZHL1RGNFVuRVhFRlJrU3NGd2VvRzkzZWtGVlpEaXFLMTVMQ1pHYUlHckJScSIsIm1hYyI6IjcyODQzNmVmNWY2OGRhMGExZWNlM2Y4ZmVjNjI3YjNkZDg4NjNmOWM0OGE1ZmNmMDczYmVjZjdjZjgwNjM4NDYiLCJ0YWciOiIifQ%3D%3D; loc_latitude=eyJpdiI6IlBPQ2NHL2JONi9IVG5uTFlsT0Yxbnc9PSIsInZhbHVlIjoiL2Zyc1NkdHY4MU1uVERnNmdVS0NXVUlzZXpuZWwyZkVEeTdoUVdud1U0Q0dGY2xBTm82eXFKRnVVN3lWRlVIWCIsIm1hYyI6ImM0YjhiMGJiMzE1N2VkNGNhY2FhOTJhOTMzM2I0Mzg1NGEyZDM1MzU0YzA1NjE2NTk1ZDdkZGMzYzA3NmQxZTgiLCJ0YWciOiIifQ%3D%3D; loc_longitude=eyJpdiI6IlZPdFpMRjI4US9pUnc3UFh2N09VNHc9PSIsInZhbHVlIjoiZGV4eGJ4QjZyRVBqVVNrd2lLSWhmekd0RE5PU0tIbVcxZmJKVzVHRmRES2hOWC9UNFhNa3UvQ3N3NGc1Q0gyNyIsIm1hYyI6IjJhMjRhNmRlOGRiMDE3M2FkNTFhZjk4Yjg5YWU2ZmQ4N2IyZjdmOWE0OTk2NGI1MzYyYjZjNzUyYjhlMTRmNzkiLCJ0YWciOiIifQ%3D%3D; location=eyJpdiI6IlQ1V0FBOFBEN1Q0MlNPaG9zbklEV1E9PSIsInZhbHVlIjoiQk9taUdZOXBCOHE2dzd1SS9nVkw3TXJlWGpndnB0V213UGtFL1lmYjZlVHAvempaSzVGcVpsTVE0bnFWRlNFRUY2NGIvYjNmS2F6OTV5TitUS3U4OTNMUzRSS2k3c3JndHJOamxBV3ExYVBOb2o5VlBiTnQwWFBwSG5nclBHTUk0MVlXWGdTUDA2K05jNElleEl4Rngwd2hUVzdJdFJtSU8ydGtKaEFXeTZSbmE4NVdhcHlnYWczVmJPczBhMkpuQ3UzOWpZeUZ2Yk9YbENrSldEU09CMk5kazBnN2ZEU3ZnMGJ6MWdYQy84RVAzMnVZS2tzZlVvbyt2V0RJODU4eSIsIm1hYyI6ImQ2MjE0M2Q5MTMzZDI4NGJjMDU0ZmQ2Nzg3MWQ0ZmQ1Yjg2MmVkMmJiOWFhZWQyOTcxMTY1OGIxMzk3YWE2OGIiLCJ0YWciOiIifQ%3D%3D"
  );

  const requestOptions = {
    method: "GET",
    headers: myHeaders,
    redirect: "follow",
  };

  const response = await fetch(
    "https://api.myzenrewards.com/api/downline",
    requestOptions
  )
    .then((response) => response.json())
    .then((result) => result)
    .catch((error) => console.error(error));

  const actualData = normalizeDownlinePayload(response);
  return actualData;
}

export function normalizeDownlinePayload(payload) {
  const nodes = [];
  const visited = new Set();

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
        user?.direct_referees_count ??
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
      level,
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
        dataSection.total_direct_referees ??
        rootUser.direct_referees_count ??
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

  return { nodes, rootIds };
}
