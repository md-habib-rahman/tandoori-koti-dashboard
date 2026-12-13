"use client";

import { Pencil, Trash2, Eye, EyeOff, Utensils } from "lucide-react";

export default function CategoryTable({
  categories,
  onEdit,
  onToggleActive,
  onDelete,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/90 text-xs font-semibold tracking-wide text-stone-600 uppercase">
              <th className="px-5 py-3.5">Order</th>
              <th className="px-5 py-3.5">English Name</th>
              <th className="px-5 py-3.5">Finnish Name</th>
              <th className="px-5 py-3.5">Slug</th>
              <th className="px-5 py-3.5">Dishes</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-stone-200/80">
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className={`transition hover:bg-stone-50/80 ${
                  !cat.isActive ? "bg-stone-50/50 opacity-70" : ""
                }`}
              >
                <td className="px-5 py-3.5">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-amber-100 px-2 text-xs font-bold text-amber-800">
                    {cat.sortOrder}
                  </span>
                </td>

                <td className="px-5 py-3.5 font-serif text-base font-bold text-stone-900">
                  {cat.nameEn}
                </td>

                <td className="px-5 py-3.5 text-stone-700">{cat.nameFi}</td>

                <td className="px-5 py-3.5 font-mono text-xs text-stone-400">
                  /{cat.slug}
                </td>

                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                    <Utensils className="h-3 w-3 text-amber-600" />
                    {cat.dishCount}
                  </span>
                </td>

                <td className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleActive(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      cat.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200"
                    }`}
                  >
                    {cat.isActive ? (
                      <>
                        <Eye className="h-3 w-3" /> Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Hidden
                      </>
                    )}
                  </button>
                </td>

                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(cat)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-600 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(cat)}
                      title={
                        cat.dishCount > 0
                          ? "Cannot delete category with assigned dishes"
                          : "Delete category"
                      }
                      className="grid h-8 w-8 place-items-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
