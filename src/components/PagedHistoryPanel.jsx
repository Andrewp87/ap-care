import React, { useEffect, useState } from "react";
import { ukDayEndUtcIso, ukDayStartUtcIso } from "../lib/ukTime";
import { schemaHeadersForRestPath } from "../lib/dbSchema";

// ============================================================================
// AP Care — Phase 1.5: Paged & Date-Filtered History Panel
// - Queries Supabase REST directly with `Prefer: count=exact` so the heading
//   always displays the exact database count (never capped at 100 or sliced)
// - Built-in From / To date filter + Previous / Next paging (25 rows/page)
// - Uses Europe/London day boundaries so summer (BST) dates are never 1 hour out
// ============================================================================

function parseContentRangeTotal(headerVal, fallbackLen = 0) {
  if (!headerVal) return fallbackLen;
  const parts = String(headerVal).split("/");
  if (parts.length !== 2) return fallbackLen;
  const n = Number(parts[1]);
  return Number.isFinite(n) ? n : fallbackLen;
}

export default function PagedHistoryPanel({
  title = "History",
  subtitle = "",
  table = "",
  settingId = "",
  orderColumn = "created_at",
  dateColumn = "created_at",
  dateColumnIsDateOnly = false,
  selectColumns = "*",
  extraQuery = "",
  pageSize = 25,
  refreshKey = 0,
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  fetchImpl = fetch, // renews an expired sign-in and tries again
  emptyMessage = "No records found.",
  renderContent = null,
  embedded = false,
  className = "",
  headerActions = null,
  topBanner = null,
  fallbackRows = null,
}) {
  const canQueryServer = Boolean(supabaseUrl && supabaseAnonKey && accessToken && table && settingId);
  const [rows, setRows] = useState(() => (canQueryServer ? [] : Array.isArray(fallbackRows) ? fallbackRows.slice(0, pageSize) : []));
  const [totalCount, setTotalCount] = useState(() => (canQueryServer ? 0 : Array.isArray(fallbackRows) ? fallbackRows.length : 0));
  const [page, setPage] = useState(0);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Reset to page 0 when date filters change
  useEffect(() => {
    setPage(0);
  }, [fromDate, toDate, settingId, extraQuery]);

  // Fallback client-side paging when rendered without a live server connection
  useEffect(() => {
    if (canQueryServer) return;
    const list = Array.isArray(fallbackRows) ? fallbackRows : [];
    setTotalCount(list.length);
    setRows(list.slice(page * pageSize, (page + 1) * pageSize));
  }, [canQueryServer, fallbackRows, page, pageSize]);

  useEffect(() => {
    if (!canQueryServer) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const loadPage = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const params = [
          `setting_id=eq.${encodeURIComponent(settingId)}`,
          `select=${encodeURIComponent(selectColumns)}`,
          `order=${encodeURIComponent(orderColumn)}.desc`,
          `limit=${pageSize}`,
          `offset=${page * pageSize}`,
        ];

        if (extraQuery) {
          params.push(extraQuery);
        }

        if (fromDate) {
          const fromVal = dateColumnIsDateOnly
            ? fromDate
            : ukDayStartUtcIso(fromDate);
          params.push(`${encodeURIComponent(dateColumn)}=gte.${encodeURIComponent(fromVal)}`);
        }

        if (toDate) {
          const toVal = dateColumnIsDateOnly
            ? toDate
            : ukDayEndUtcIso(toDate);
          params.push(`${encodeURIComponent(dateColumn)}=lte.${encodeURIComponent(toVal)}`);
        }

        const restPath = `/rest/v1/${table}`;
        const res = await fetchImpl(`${supabaseUrl}${restPath}?${params.join("&")}`, {
          method: "GET",
          signal: controller.signal,
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "count=exact",
            ...schemaHeadersForRestPath(restPath, "GET"),
          },
        });

        const text = await res.text();
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${text || "Failed to load records"}`);
        }

        const data = text ? JSON.parse(text) : [];
        const list = Array.isArray(data) ? data : [];
        const exact = parseContentRangeTotal(res.headers.get("content-range"), list.length);

        if (!cancelled) {
          setRows(list);
          setTotalCount(exact);
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        console.error(`PagedHistoryPanel (${table}) load failed:`, err);
        if (!cancelled) {
          setErrorMsg("Could not load records — tap Retry to try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPage();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    canQueryServer,
    supabaseUrl,
    supabaseAnonKey,
    accessToken,
    table,
    settingId,
    orderColumn,
    dateColumn,
    dateColumnIsDateOnly,
    selectColumns,
    extraQuery,
    pageSize,
    page,
    fromDate,
    toDate,
    refreshKey,
    retryCount,
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startRow = totalCount === 0 ? 0 : page * pageSize + 1;
  const endRow = Math.min(totalCount, page * pageSize + rows.length);
  const hasDateFilter = Boolean(fromDate || toDate);

  const Wrapper = embedded ? "div" : "section";
  const Heading = embedded ? "h3" : "h2";
  const wrapperClass = embedded
    ? `border-t border-stone-200 pt-4 space-y-3 ${className}`.trim()
    : `rounded-2xl bg-white border border-stone-200 p-5 space-y-4 ${className}`.trim();

  return (
    <Wrapper className={wrapperClass} data-paged-table={table || undefined}>
      {topBanner}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Heading className={embedded ? "text-sm font-semibold text-stone-900" : "text-base font-semibold text-stone-900"}>
            {title} ({totalCount})
          </Heading>
          {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
        </div>

        {/* Optional header actions + Date Range Filter */}
        <div className="flex flex-wrap items-end gap-2">
          {headerActions}
          {canQueryServer && (
            <>
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-0.5">
                  From
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-stone-300 px-2.5 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-0.5">
                  To
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-stone-300 px-2.5 text-xs bg-white"
                />
              </div>
              {hasDateFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate("");
                    setToDate("");
                  }}
                  className="min-h-[40px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
                >
                  Clear dates
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setRetryCount((n) => n + 1)}
            className="min-h-[36px] px-3 rounded-lg bg-[#B42318] text-white font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-2" aria-label={`Loading ${title}`}>
          <div className="h-10 rounded-lg bg-stone-100 animate-pulse" />
          <div className="h-10 rounded-lg bg-stone-100 animate-pulse" />
          <div className="h-10 rounded-lg bg-stone-100 animate-pulse" />
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-stone-500">
          {hasDateFilter ? "No records match the selected date range." : emptyMessage}
        </p>
      ) : typeof renderContent === "function" ? (
        renderContent(rows)
      ) : null}

      {/* Paging Footer */}
      {totalCount > 0 && (
        <div className="border-t border-stone-200 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
          <span>
            Showing <strong>{startRow}–{endRow}</strong> of <strong>{totalCount}</strong>
            {hasDateFilter ? " matching records" : " total records"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 0 || loading}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="min-h-[40px] px-3 rounded-lg border border-stone-300 bg-white font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-medium text-stone-700">
              Page {page + 1} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[40px] px-3 rounded-lg border border-stone-300 bg-white font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </Wrapper>
  );
}
