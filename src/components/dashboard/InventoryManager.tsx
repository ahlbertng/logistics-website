import React, { useState } from 'react';
import {
  Boxes,
  Download,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  adjustInventoryStock,
  deleteInventoryItem,
  upsertInventoryItem,
} from '../../lib/logisticsService';
import {
  GLOBAL_HUBS,
  InventoryItem,
  InventoryStatus,
  SiteConfig,
} from '../../types/logistics';

interface InventoryManagerProps {
  items: InventoryItem[];
  siteConfig: SiteConfig;
  isStaff: boolean;
  isAdmin: boolean;
}

export function InventoryManager({ items, siteConfig, isStaff, isAdmin }: InventoryManagerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InventoryStatus | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add/Edit SKU form
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Cold Chain Packaging');
  const [hubCode, setHubCode] = useState('CVG-US-01');
  const [quantityOnHand, setQuantityOnHand] = useState(100);
  const [quantityReserved, setQuantityReserved] = useState(0);
  const [reorderPoint, setReorderPoint] = useState(25);
  const [unitValueUsd, setUnitValueUsd] = useState(120);
  const [lotNumber, setLotNumber] = useState('LOT-2026-NEW');
  const [saving, setSaving] = useState(false);

  const filtered = items.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.sku.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.hubCode.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleExportCsv = () => {
    const headers = [
      'SKU',
      'Name',
      'Category',
      'Hub Code',
      'Hub City',
      'On Hand',
      'Reserved',
      'Available',
      'Reorder Point',
      'Unit Value USD',
      'Lot Number',
      'Status',
    ];
    const rows = filtered.map((i) => [
      i.sku,
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.category}"`,
      i.hubCode,
      `"${i.hubCity}"`,
      i.quantityOnHand,
      i.quantityReserved,
      Math.max(0, i.quantityOnHand - i.quantityReserved),
      i.reorderPoint,
      i.unitValueUsd,
      i.lotNumber,
      i.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const brandSlug =
      (siteConfig.companyName || 'logistics')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'logistics';
    link.download = `${brandSlug}-inventory-snapshot-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddSku = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const hub = GLOBAL_HUBS.find((h) => h.code === hubCode) || GLOBAL_HUBS[0];
      await upsertInventoryItem({
        sku,
        name,
        category,
        hubCode: hub.code,
        hubCity: hub.city,
        quantityOnHand,
        quantityReserved,
        reorderPoint,
        unitValueUsd,
        lotNumber,
        isNew: true,
      });
      setShowAddModal(false);
      setSku('');
      setName('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, product name, category, or hub..."
              className="w-full pl-10 pr-3 py-2 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-md overflow-x-auto">
            {(['all', 'optimal', 'low_stock', 'out_of_stock'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {st === 'all'
                  ? `All SKUs (${items.length})`
                  : st === 'optimal'
                  ? 'Optimal'
                  : st === 'low_stock'
                  ? 'Low Stock'
                  : 'Out of Stock'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
          {isStaff && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{ backgroundColor: siteConfig.primaryColor }}
              className="inline-flex items-center gap-2 px-4 py-2 text-white text-xs font-semibold rounded-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Inventory SKU</span>
            </button>
          )}
        </div>
      </div>

      {/* High-Density Inventory Table */}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Boxes className="w-8 h-8 text-neutral-400 mx-auto" />
            <h3 className="text-sm font-bold text-neutral-900">No warehouse inventory records</h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Add a new supply chain SKU or adjust filters to inspect global hub stock levels.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Item &amp; Category</th>
                  <th className="py-3 px-4">Warehouse Hub</th>
                  <th className="py-3 px-4 text-right">On Hand</th>
                  <th className="py-3 px-4 text-right">Reserved</th>
                  <th className="py-3 px-4 text-right">Available</th>
                  <th className="py-3 px-4 text-right">Unit Value</th>
                  <th className="py-3 px-4">Stock State</th>
                  {isStaff && <th className="py-3 px-4 text-right">Adjust</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs">
                {filtered.map((item) => {
                  const available = Math.max(0, item.quantityOnHand - item.quantityReserved);
                  const stateColor =
                    item.status === 'optimal'
                      ? 'text-emerald-700'
                      : item.status === 'low_stock'
                      ? 'text-amber-700'
                      : 'text-red-700';
                  const stateLabel =
                    item.status === 'optimal'
                      ? 'Optimal'
                      : item.status === 'low_stock'
                      ? 'Low Stock'
                      : 'Out of Stock';
                  return (
                    <tr key={item.sku} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-semibold text-neutral-900 whitespace-nowrap">
                        {item.sku}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-neutral-900">{item.name}</p>
                        <p className="text-[11px] text-neutral-500">
                          {item.category} · {item.lotNumber}
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-mono text-neutral-800">{item.hubCode}</span>
                        <span className="text-neutral-400 mx-1">·</span>
                        <span className="text-neutral-600">{item.hubCity}</span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-neutral-900">
                        {item.quantityOnHand.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-neutral-600">
                        {item.quantityReserved.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-neutral-900">
                        {available.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-neutral-700">
                        ${item.unitValueUsd.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`font-semibold ${stateColor}`}>{stateLabel}</span>
                        <span className="text-neutral-400 mx-1">·</span>
                        <span className="text-neutral-500 tabular-nums">
                          Min {item.reorderPoint}
                        </span>
                      </td>
                      {isStaff && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => adjustInventoryStock(item, 10, 0)}
                              className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded cursor-pointer"
                              title="Restock +10 units"
                            >
                              <Plus className="w-3 h-3" />
                              10
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustInventoryStock(item, -10, 0)}
                              className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded cursor-pointer"
                              title="Dispatch -10 units"
                            >
                              <Minus className="w-3 h-3" />
                              10
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => deleteInventoryItem(item.sku)}
                                className="p-1 text-neutral-400 hover:text-red-600 rounded cursor-pointer"
                                aria-label={`Delete ${item.sku}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Inventory SKU Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-xl max-w-lg w-full overflow-hidden">
            <div
              className="px-6 py-4 flex items-center justify-between"
              style={{ backgroundColor: siteConfig.accentColor }}
            >
              <h3 className="text-base font-bold text-neutral-950">Add Supply Chain SKU</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-neutral-800 hover:bg-black/10 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSku} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="SKU-BIO-305"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Warehouse Hub
                  </label>
                  <select
                    value={hubCode}
                    onChange={(e) => setHubCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md bg-white"
                  >
                    {GLOBAL_HUBS.map((h) => (
                      <option key={h.code} value={h.code}>
                        {h.code} · {h.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Product / Asset Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Temperature-Controlled Pallet Liner"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Lot / Batch Number
                  </label>
                  <input
                    type="text"
                    required
                    value={lotNumber}
                    onChange={(e) => setLotNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    On Hand
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={quantityOnHand}
                    onChange={(e) => setQuantityOnHand(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Reserved
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={quantityReserved}
                    onChange={(e) => setQuantityReserved(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Reorder Pt
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={reorderPoint}
                    onChange={(e) => setReorderPoint(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Value ($)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={0.5}
                    value={unitValueUsd}
                    onChange={(e) => setUnitValueUsd(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ backgroundColor: siteConfig.primaryColor }}
                  className="px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save SKU'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
