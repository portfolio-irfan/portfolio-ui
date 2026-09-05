import React, { useState, useMemo, useEffect, useRef } from "react";
import { webTemplates, categories, type WebTemplate } from "../../data/websAsterData";

export default function WebsAsterGallery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"name-asc" | "name-desc" | "id-asc" | "id-desc">("id-asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(32);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const galleryTopRef = useRef<HTMLDivElement>(null);

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: webTemplates.length };
    webTemplates.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  // Filter & sort templates
  const filteredTemplates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return webTemplates
      .filter((item) => {
        const matchesCategory =
          selectedCategory === "All" || item.category === selectedCategory;
        const matchesSearch =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.id.toString() === query;

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "name-asc") {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === "name-desc") {
          return b.title.localeCompare(a.title);
        }
        if (sortBy === "id-desc") {
          return b.id - a.id;
        }
        return a.id - b.id;
      });
  }, [searchQuery, selectedCategory, sortBy]);

  // Reset page when search or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, sortBy, itemsPerPage]);

  // Pagination calculation
  const totalItems = filteredTemplates.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedTemplates = useMemo(() => {
    return filteredTemplates.slice(startIndex, endIndex);
  }, [filteredTemplates, startIndex, endIndex]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (galleryTopRef.current) {
      galleryTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCopy = (item: WebTemplate, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(item.path);
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === item.id ? null : curr));
    }, 2000);
  };

  return (
    <div ref={galleryTopRef} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Control Panel: Search & Filter Toolbar */}
      <div className="bg-white border-2 border-black p-4 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-sm mb-8">
        {/* Search Row */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              id="webs-aster-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 670+ templates (e.g., agency, 3d, portfolio, accountant, yoga)..."
              className="w-full pl-11 pr-10 py-3 text-sm sm:text-base bg-neutral-50 border-2 border-black rounded-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-black placeholder-neutral-500 font-sans transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-black transition-colors"
                title="Clear search"
              >
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-sm font-mono">
            <span className="px-3 py-2 bg-neutral-100 border border-black rounded-sm font-semibold">
              {totalItems} / {webTemplates.length} templates
            </span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 pt-4 border-t border-neutral-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-600">
              Filter by Category:
            </span>
            {selectedCategory !== "All" && (
              <button
                onClick={() => setSelectedCategory("All")}
                className="text-xs font-semibold text-neutral-700 hover:text-black underline cursor-pointer"
              >
                Reset filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const count = categoryCounts[cat] || 0;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs sm:text-sm rounded-sm font-medium border-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5"
                      : "bg-white text-black border-neutral-300 hover:border-black hover:bg-neutral-50"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                      isSelected ? "bg-white text-black font-bold" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sorting & Items per page bar */}
        <div className="mt-4 pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-neutral-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-neutral-50 border border-black rounded-sm px-2.5 py-1 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-black cursor-pointer"
            >
              <option value="id-asc">Original Order (#1 to #{webTemplates.length})</option>
              <option value="id-desc">Latest First (#{webTemplates.length} to #1)</option>
              <option value="name-asc">Title: A to Z</option>
              <option value="name-desc">Title: Z to A</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-medium text-neutral-600">Per page:</span>
            <div className="flex border border-black rounded-sm overflow-hidden">
              {[24, 48, 96].map((num) => (
                <button
                  key={num}
                  onClick={() => setItemsPerPage(num)}
                  className={`px-2.5 py-1 text-xs font-mono font-medium transition-colors ${
                    itemsPerPage === num
                      ? "bg-black text-white"
                      : "bg-white text-black hover:bg-neutral-100"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Header Info */}
      <div className="flex items-center justify-between mb-6 px-1">
        <p className="text-xs sm:text-sm text-neutral-600 font-mono">
          {totalItems > 0 ? (
            <>
              Showing <span className="font-bold text-black">{startIndex + 1}</span>–
              <span className="font-bold text-black">{endIndex}</span> of{" "}
              <span className="font-bold text-black">{totalItems}</span> matching templates
            </>
          ) : (
            "No templates match your search criteria"
          )}
        </p>

        {totalPages > 1 && (
          <span className="text-xs font-mono bg-neutral-200 text-neutral-800 px-2.5 py-1 rounded-sm border border-neutral-300">
            Page {currentPage} of {totalPages}
          </span>
        )}
      </div>

      {/* Gallery Grid */}
      {paginatedTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {paginatedTemplates.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between bg-white border-2 border-black p-4 rounded-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]"
              >
                {/* Top Badge & Number Row */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 border border-black bg-neutral-100 text-black group-hover:bg-black group-hover:text-white transition-colors rounded-sm truncate">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-500 shrink-0 font-medium">
                      #{item.id.toString().padStart(3, "0")}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h3
                    className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-black line-clamp-1 mb-1 transition-colors"
                    title={item.title}
                  >
                    {item.title}
                  </h3>

                  {/* File name & Icon */}
                  <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-500 mb-4 truncate">
                    <svg
                      className="w-3.5 h-3.5 shrink-0 text-neutral-400 group-hover:text-black transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="truncate">{item.name}</span>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t border-neutral-100 flex items-center gap-2 mt-auto">
                  <a
                    href={item.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-black hover:bg-neutral-800 transition-colors border border-black rounded-sm shadow-sm"
                  >
                    <span>Live Preview</span>
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>

                  <button
                    type="button"
                    onClick={(e) => handleCopy(item, e)}
                    className={`inline-flex items-center justify-center p-2 text-xs font-medium border border-black rounded-sm transition-all cursor-pointer ${
                      isCopied
                        ? "bg-green-600 text-white border-green-700"
                        : "bg-neutral-100 text-black hover:bg-neutral-200"
                    }`}
                    title={isCopied ? "URL Copied!" : "Copy Template URL"}
                  >
                    {isCopied ? (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-16 px-4 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-sm max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 bg-neutral-100 border-2 border-black rounded-full flex items-center justify-center text-neutral-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h4 className="text-lg font-bold text-slate-900 mb-1">No templates found</h4>
          <p className="text-sm text-neutral-600 mb-6">
            We couldn't find any templates matching "{searchQuery}". Try adjusting your keywords or clearing the category filter.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="px-4 py-2 bg-black text-white text-xs sm:text-sm font-semibold rounded-sm border border-black hover:bg-neutral-800 transition-colors shadow-sm cursor-pointer"
            >
              Reset Search & Filters
            </button>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-sm">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border-2 border-black rounded-sm transition-all flex items-center gap-1.5 ${
              currentPage === 1
                ? "opacity-40 cursor-not-allowed bg-neutral-100 text-neutral-500 border-neutral-300"
                : "bg-white hover:bg-black hover:text-white cursor-pointer"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Previous</span>
          </button>

          {/* Page Indicators */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full px-2 py-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((page) => {
                return (
                  page === 1 ||
                  page === totalPages ||
                  Math.abs(page - currentPage) <= 2
                );
              })
              .map((page, idx, arr) => {
                const prevPage = arr[idx - 1];
                const showEllipsis = prevPage && page - prevPage > 1;

                return (
                  <React.Fragment key={page}>
                    {showEllipsis && (
                      <span className="px-2 py-1 text-xs font-mono text-neutral-400">...</span>
                    )}
                    <button
                      onClick={() => handlePageChange(page)}
                      className={`w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm font-mono font-semibold border-2 border-black rounded-sm transition-all cursor-pointer ${
                        currentPage === page
                          ? "bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                          : "bg-white text-black hover:bg-neutral-100"
                      }`}
                    >
                      {page}
                    </button>
                  </React.Fragment>
                );
              })}
          </div>

          <button
            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border-2 border-black rounded-sm transition-all flex items-center gap-1.5 ${
              currentPage === totalPages
                ? "opacity-40 cursor-not-allowed bg-neutral-100 text-neutral-500 border-neutral-300"
                : "bg-white hover:bg-black hover:text-white cursor-pointer"
            }`}
          >
            <span>Next</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
