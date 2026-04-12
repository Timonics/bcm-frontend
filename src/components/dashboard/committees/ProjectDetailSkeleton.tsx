/**
 * ProjectDetailSkeleton.tsx
 *
 * Skeleton loader for the project detail page.
 * Shown while data is being fetched.
 * Matches the structure of the actual detail page.
 */

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import styles from "@/styles/committees.module.css";

export function ProjectDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Back Button Skeleton */}
      <div className={`${styles.shimmer} w-32 h-9 rounded-lg`} />

      {/* Header Section Skeleton */}
      <Card className="border-[#EDF1F7] shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-start gap-4 mb-4">
                <div className={`${styles.shimmer} w-14 h-14 rounded-xl`} />
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-2">
                    <div className={`${styles.shimmer} w-64 h-8`} />
                    <div className={`${styles.shimmer} w-20 h-6 rounded-full`} />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className={`${styles.shimmer} w-32 h-5`} />
                    <div className={`${styles.shimmer} w-24 h-5`} />
                    <div className={`${styles.shimmer} w-32 h-5`} />
                  </div>
                  <div className={`${styles.shimmer} w-full h-16 mt-3`} />
                </div>
              </div>

              {/* Timeline Skeleton */}
              <div className="p-4 bg-[#F7F9FC] border border-[#EDF1F7] rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`${styles.shimmer} w-4 h-4 rounded-full`} />
                  <div className={`${styles.shimmer} w-32 h-4`} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i}>
                      <div className={`${styles.shimmer} w-20 h-3 mb-1`} />
                      <div className={`${styles.shimmer} w-28 h-4`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions Skeleton */}
            <div className="flex lg:flex-col gap-3">
              <div className={`${styles.shimmer} w-36 h-10 rounded-lg`} />
              <div className={`${styles.shimmer} w-36 h-10 rounded-lg`} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Committee Leadership Section Skeleton */}
      <Card className="border-[#EDF1F7] shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className={`${styles.shimmer} w-5 h-5 rounded-full`} />
            <div className={`${styles.shimmer} w-48 h-5`} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-5 border border-[#EDF1F7] rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`${styles.shimmer} w-5 h-5 rounded-full`} />
                    <div className={`${styles.shimmer} w-24 h-4`} />
                  </div>
                  <div className={`${styles.shimmer} w-20 h-6 rounded-full`} />
                </div>
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`${styles.shimmer} w-12 h-12 rounded-full`} />
                    <div className="flex-1">
                      <div className={`${styles.shimmer} w-32 h-4 mb-1`} />
                      <div className={`${styles.shimmer} w-24 h-3`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className={`${styles.shimmer} w-full h-3`} />
                    <div className={`${styles.shimmer} w-40 h-3`} />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className={`${styles.shimmer} w-full h-8 rounded-lg`} />
                  <div className={`${styles.shimmer} w-full h-8 rounded-lg`} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Committee Members Section Skeleton */}
      <Card className="border-[#EDF1F7] shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`${styles.shimmer} w-5 h-5 rounded-full`} />
              <div className={`${styles.shimmer} w-40 h-5`} />
            </div>
            <div className={`${styles.shimmer} w-28 h-8 rounded-lg`} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F7F9FC]">
                <tr>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <th key={i} className="px-4 py-3">
                      <div className={`${styles.shimmer} w-20 h-3`} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((j) => (
                      <td key={j} className="px-4 py-4">
                        <div className={`${styles.shimmer} ${j === 1 ? "w-40 h-4" : "w-24 h-4"}`} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Project History Section Skeleton */}
      <Card className="border-[#EDF1F7] shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className={`${styles.shimmer} w-5 h-5 rounded-full`} />
            <div className={`${styles.shimmer} w-32 h-5`} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <div className={`${styles.shimmer} w-8 h-8 rounded-full`} />
                <div className="flex-1">
                  <div className={`${styles.shimmer} w-48 h-4 mb-2`} />
                  <div className={`${styles.shimmer} w-full h-3 mb-1`} />
                  <div className={`${styles.shimmer} w-3/4 h-3`} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}