
import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

import Pagination from './Pagination';
import EmptyState from './EmptyState';

export default function DataTable({
  columns = [],
  data = [],
  pageSize = 10,
  emptyTitle,
  emptyDescription,
  onRowClick,
  keyField = 'id',
}) {
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'asc',
  });

  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === 'asc'
          ? 'desc'
          : 'asc',
    }));

    setCurrentPage(1);
  };

  // S.No first, Actions second, remaining columns next
  const orderedColumns = useMemo(() => {
    const actionCol = columns.find(
      (c) => c.key === 'actions' || c.key === 'action'
    );

    const otherCols = columns.filter(
      (c) => c.key !== 'actions' && c.key !== 'action'
    );

    const snoCol = {
      key: '__sno__',
      label: 'S.No',
      align: 'center',
      sortable: false,
    };

    return [
      snoCol,
      ...(actionCol ? [{ ...actionCol, align: 'center' }] : []),
      ...otherCols,
    ];
  }, [columns]);

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;

    const col = columns.find(
      (c) => c.key === sortConfig.key
    );

    return [...data].sort((a, b) => {
      const aVal = col?.sortValue
        ? col.sortValue(a)
        : a[sortConfig.key];

      const bVal = col?.sortValue
        ? col.sortValue(b)
        : b[sortConfig.key];

      if (aVal === bVal) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      if (
        typeof aVal === 'number' &&
        typeof bVal === 'number'
      ) {
        return sortConfig.direction === 'asc'
          ? aVal - bVal
          : bVal - aVal;
      }

      const comparison = String(aVal).localeCompare(
        String(bVal),
        'en-IN',
        { numeric: true }
      );

      return sortConfig.direction === 'asc'
        ? comparison
        : -comparison;
    });
  }, [data, sortConfig, columns]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(sortedData.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  // Empty State
  if (data.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.025)]">

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">

          {/* Header */}
          <thead>
            <tr className="bg-[#F9FAFB] border-b border-[#EAECEF]">

              {orderedColumns.map((col) => {
                const isSorted = sortConfig.key === col.key;

                return (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && handleSort(col.key)}
                    className={`
            whitespace-nowrap px-5 py-3.5
            text-xs font-semibold text-[#525866]
            ${col.align === 'right' ? 'text-right' : ''}
            ${col.align === 'center' ? 'text-center' : ''}
            ${col.sortable
                        ? 'cursor-pointer select-none transition-colors hover:text-[#38479F]'
                        : ''
                      }
          `}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className={isSorted ? 'text-[#38479F]' : ''}>
                        {col.label}
                      </span>

                      {col.sortable && (
                        <span className={isSorted ? 'text-[#38479F]' : 'text-[#94A3B8]'}>
                          {isSorted ? (
                            sortConfig.direction === 'asc' ? (
                              <ArrowUp size={13} />
                            ) : (
                              <ArrowDown size={13} />
                            )
                          ) : (
                            <ArrowUpDown size={13} />
                          )}
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}

            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-slate-100">

            {paginatedData.map((row, idx) => {
              const serialNumber =
                (safePage - 1) * pageSize + idx + 1;

              return (
                <tr
                  key={row[keyField] ?? idx}
                  onClick={() => onRowClick?.(row)}
                  className={`
                    group transition-colors duration-200
                    hover:bg-slate-50/80
                    ${onRowClick
                      ? 'cursor-pointer'
                      : ''
                    }
                  `}
                >

                  {orderedColumns.map((col) => (
                    <td
                      key={col.key}
                      className={`
                        whitespace-nowrap px-5 py-4
                        text-[13px] text-slate-700
                        ${col.align === 'right' ? 'text-right' : ''}
                        ${col.align === 'center' ? 'text-center' : ''}
                        ${col.cellClassName || ''}
                      `}
                    >

                      {/* Serial Number */}
                      {col.key === '__sno__' ? (
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-slate-100 px-2 text-[11px] font-semibold tabular-nums text-slate-500 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600">
                          {serialNumber}
                        </span>
                      ) : (
                        col.render
                          ? col.render(row, serialNumber)
                          : row[col.key] ?? '—'
                      )}

                    </td>
                  ))}

                </tr>
              );
            })}

          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="border-t border-slate-100 bg-white px-1">
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={sortedData.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

    </div>
  );
}
