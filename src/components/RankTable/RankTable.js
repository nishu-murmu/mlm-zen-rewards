import { h } from "preact";
import { useEffect, useState } from "preact/hooks";
import { fetchRanks } from "../../services/ranksApi.js";
import "./RankTable.css";

const RankTable = () => {
  const [ranks, setRanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeRank, setActiveRank] = useState(null);

  useEffect(() => {
    const loadRanks = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchRanks();

        // Normalize the API response
        const ranksData = normalizeRanksData(data);
        setRanks(ranksData);

        // Find and set the active rank (if provided by API)
        const active = ranksData.find((rank) => rank.isActive);
        if (active) {
          setActiveRank(active.id);
        }
      } catch (err) {
        console.error("Failed to fetch ranks:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadRanks();
  }, []);

  const normalizeRanksData = (data) => {
    // Handle different possible API response structures
    const ranksArray = data?.data?.ranks || [];

    return ranksArray.map((rank, index) => {
      // Add null/undefined check for rank itself
      if (!rank || typeof rank !== "object") {
        return {
          id: `rank-${index}`,
          name: "",
          abbreviation: "",
          icon: getDefaultIcon(""),
          mcr: "-",
          teamRebates: "-",
          outsideRebates: "-",
          isActive: false,
        };
      }
      const requirements = rank.requirements || {};
      return {
        id: rank.id || rank.rank_id || `rank-${index}`,
        name: rank.name || rank.rank_name || "",
        abbreviation: rank.abbreviation || rank.abbr || "",
        icon: rank.icon || getDefaultIcon(rank.name || rank.rank_name || ""),
        mcr:
          requirements.mcr !== undefined && requirements.mcr !== null
            ? requirements.mcr
            : "-",
        teamRebates:
          requirements.tr !== undefined && requirements.tr !== null
            ? requirements.tr
            : "-",
        outsideRebates:
          requirements.or !== undefined && requirements.or !== null
            ? requirements.or
            : "-",
        isActive: rank.is_active || rank.isActive || false,
      };
    });
  };

  const getDefaultIcon = (rankName) => {
    const iconMap = {
      "Associate 1": "⭐",
      "Associate 2": "⭐",
      Manager: "👑",
      "Team Leader": "👑",
      Executive: "🛡️",
      Ruby: "💎",
      Emerald: "💎",
      Diamond: "💎",
      "Double Diamond": "💎",
      Ambassador: "🏅",
      "President's Team": "⭐",
    };
    return iconMap[rankName] || "⭐";
  };

  const formatValue = (value) => {
    if (value === "-" || value === null || value === undefined) return "-";
    if (typeof value === "number") {
      return value.toLocaleString();
    }
    return value;
  };

  if (loading) {
    return (
      <div className="rank-table-container">
        <div className="rank-table-loading">Loading ranks...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rank-table-container">
        <div className="rank-table-error">Error loading ranks: {error}</div>
      </div>
    );
  }

  return (
    <div className="rank-table-container">
      <div className="rank-table-card">
        <div className="rank-table-header">
          <h2 className="rank-table-title">Rank & Earnings</h2>
        </div>
        <div className="rank-table-wrapper">
          <table className="rank-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>
                  MCR
                  <span
                    className="info-icon"
                    title="Minimum Customer Requirement"
                  >
                    ℹ️
                  </span>
                </th>
                <th>
                  Team Rebates (TR)
                  <span className="info-icon" title="Team Rebates">
                    ℹ️
                  </span>
                </th>
                <th>
                  Outside Rebates (OR)
                  <span className="info-icon" title="Outside Rebates">
                    ℹ️
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ranks.map((rank) => {
                const isRowActive = activeRank === rank.id || rank.isActive;
                return (
                  <tr
                    key={rank.id}
                    className={`rank-table-row ${isRowActive ? "active" : ""}`}
                    onMouseEnter={() => setActiveRank(rank.id)}
                    onMouseLeave={() => {
                      const active = ranks.find((r) => r.isActive);
                      setActiveRank(active ? active.id : null);
                    }}
                  >
                    <td className="rank-cell">
                      <span className="rank-icon">{rank.icon}</span>
                      <span className="rank-name">
                        {rank.name}
                        {rank.abbreviation && (
                          <span className="rank-abbr">
                            {" "}
                            ({rank.abbreviation})
                          </span>
                        )}
                      </span>
                      {activeRank === rank.id && (
                        <span className="rank-status-badge">Active</span>
                      )}
                    </td>
                    <td className="rank-value">{formatValue(rank.mcr)}</td>
                    <td className="rank-value">
                      {formatValue(rank.teamRebates)}
                    </td>
                    <td className="rank-value">
                      {formatValue(rank.outsideRebates)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RankTable;
