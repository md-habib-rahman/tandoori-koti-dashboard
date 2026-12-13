"use client";

import Image from "next/image";
import { PenLine, Trash } from "lucide-react";
import { alert } from "@/lib/alert";

export default function DishTable({ items, loading, onEdit, onDelete }) {
  return (
    <div className="mt-4 hidden overflow-x-auto md:block">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-stone-200 text-[11px] font-bold tracking-wider text-stone-500 uppercase">
            <th className="px-3 py-3.5">Dish (EN / FI)</th>
            <th className="px-3 py-3.5">Category</th>
            <th className="px-3 py-3.5">Preparation & Story</th>
            <th className="px-3 py-3.5">Serving</th>
            <th className="px-3 py-3.5">Price</th>
            <th className="px-3 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 text-sm">
          {loading ? (
            <tr>
              <td colSpan={6} className="py-10 text-center text-stone-400">
                Loading dishes...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-10 text-center text-stone-400">
                No dishes found matching your query.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-stone-50/80"
              >
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.nameEn || "Dish image"}
                        width={44}
                        height={44}
                        unoptimized
                        onClick={() =>
                          alert.previewImage(item.imageUrl, item.nameEn)
                        }
                        className="h-11 w-11 shrink-0 cursor-zoom-in rounded-lg border border-stone-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-semibold text-stone-400">
                        N/A
                      </div>
                    )}
                    <div>
                      <p className="leading-tight font-semibold text-stone-900">
                        {item.nameEn}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {item.nameFi}
                      </p>
                      {item.isChefPick && (
                        <span className="mt-1 inline-block rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                          Chef&apos;s pick
                          {item.chefPickOrder ? ` #${item.chefPickOrder}` : ""}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-3 py-3">
                  <div>
                    <span className="inline-block rounded-md border border-amber-200/60 bg-amber-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-amber-800">
                      {item.categoryEn}
                    </span>
                    <p className="mt-0.5 text-[11px] text-stone-400">
                      {item.categoryFi}
                    </p>
                  </div>
                </td>

                <td className="max-w-xs px-3 py-3 text-xs text-stone-600">
                  <p className="truncate font-medium text-stone-700">
                    {item.preparationEn}
                  </p>
                  <p className="mt-0.5 truncate text-stone-400">
                    {item.preparationFi}
                  </p>
                  {(item.storyEn || item.storyFi) && (
                    <span className="mt-1 inline-block rounded border border-amber-200/60 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                      Story Added
                    </span>
                  )}
                </td>

                <td className="px-3 py-3 text-xs whitespace-nowrap text-stone-600">
                  {item.servings ||
                  item.portionLabelEn ||
                  item.portionLabelFi ? (
                    <div>
                      {item.servings ? (
                        <p className="font-semibold text-stone-700">
                          {item.servings}{" "}
                          {item.servings === 1 ? "person" : "people"}
                        </p>
                      ) : null}
                      {item.portionLabelEn && <p>{item.portionLabelEn}</p>}
                      {item.portionLabelFi && (
                        <p className="text-stone-400">{item.portionLabelFi}</p>
                      )}
                    </div>
                  ) : (
                    <span className="text-stone-300">—</span>
                  )}
                </td>

                <td className="px-3 py-3 font-semibold whitespace-nowrap text-stone-900">
                  €{parseFloat(item.price).toFixed(2)}
                </td>

                <td className="space-x-2 px-3 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    title="Edit dish"
                    className="cursor-pointer rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100"
                  >
                    <PenLine size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id, item.nameEn)}
                    title="Delete dish"
                    className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <Trash size={15} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
