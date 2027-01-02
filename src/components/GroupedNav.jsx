import React, { useState } from "react";

export const NAV_GROUPS = [
  {
    id: "floor-group",
    label: "Floor",
    defaultTab: "floor",
    tabs: [
      { id: "floor", label: "Floor & Ratios" },
      { id: "bookings", label: "Bookings & Forecast" },
      { id: "health", label: "Medicines & Accidents" },
      { id: "outings", label: "Outings & Risk" },
    ],
  },
  {
    id: "children-group",
    label: "Children",
    defaultTab: "itmp",
    tabs: [
      { id: "itmp", label: "Learning & ITMP" },
      { id: "send", label: "SEND & APDR" },
      { id: "twoyear", label: "Two-Year Check" },
      { id: "activities", label: "Activities" },
      { id: "enrol", label: "Enrol Child" },
    ],
  },
  {
    id: "staff-group",
    label: "Staff",
    defaultTab: "staff",
    tabs: [{ id: "staff", label: "Staff & SCR" }],
  },
  {
    id: "families-group",
    label: "Families",
    defaultTab: "families",
    tabs: [
      { id: "families", label: "Families & Billing" },
      { id: "portal", label: "Parent Portal" },
    ],
  },
  {
    id: "settings-group",
    label: "Settings",
    defaultTab: "settings",
    tabs: [{ id: "settings", label: "Settings" }],
  },
];

function findGroupForTab(tabId) {
  return (
    NAV_GROUPS.find((group) => group.tabs.some((tab) => tab.id === tabId)) ||
    NAV_GROUPS[0]
  );
}

export default function GroupedNav({ activeTab, onSelectTab }) {
  const [previewTab, setPreviewTab] = useState("floor");
  const currentTab = activeTab !== undefined ? activeTab : previewTab;

  const handleSelect = (tabId) => {
    if (typeof onSelectTab === "function") {
      onSelectTab(tabId);
    } else {
      setPreviewTab(tabId);
    }
  };

  const activeGroup = findGroupForTab(currentTab);

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-4 bg-white">
      {/* Row 1: 5 Primary Groups */}
      <nav aria-label="Primary sections" className="overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {NAV_GROUPS.map((group) => {
            const isActive = activeGroup.id === group.id;
            return (
              <button
                key={group.id}
                type="button"
                aria-current={isActive ? "true" : undefined}
                onClick={() => handleSelect(group.defaultTab)}
                className={
                  "min-h-[34px] sm:min-h-[44px] px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors " +
                  (isActive
                    ? "border-[#0B5D44] text-[#0B5D44]"
                    : "border-transparent text-stone-600 hover:text-stone-900")
                }
              >
                {group.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Row 2: Sub-tabs (only shown when the active group has 2+ tabs) */}
      {activeGroup.tabs.length > 1 && (
        <nav
          aria-label={activeGroup.label + " subsections"}
          className="overflow-x-auto border-t border-stone-100 py-1 sm:py-1.5"
        >
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
            {activeGroup.tabs.map((tab) => {
              const isCurrent = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => handleSelect(tab.id)}
                  className={
                    "min-h-[30px] sm:min-h-[38px] px-2.5 sm:px-3 rounded-full text-xs font-medium whitespace-nowrap border transition-colors " +
                    (isCurrent
                      ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                      : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100")
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
