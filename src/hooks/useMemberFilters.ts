// hooks/useMemberFilters.ts
//
// Supplies the dropdown options for the Members filters page
// (band / unit / class batch lists) from the live backend.
//
// Lives in its own hook so the filters component can keep them out
// of its already-large render tree.

"use client";

import { useQuery } from "@tanstack/react-query";
import { BandsService } from "@/services/bands.service";
import { UnitsService } from "@/services/units.service";
import { useClassBatches } from "@/hooks/useClasses";
import { queryKeys } from "@/lib/query-keys";

export interface NamedFilterOption {
  id: string;
  label: string;
}

export function useMemberFilterOptions() {
  const bands = useQuery({
    queryKey: queryKeys.bands.list({}),
    queryFn: () => BandsService.getBands(),
    staleTime: 5 * 60_000,
  });

  const units = useQuery({
    queryKey: queryKeys.units.list({}),
    queryFn: () => UnitsService.getUnits(),
    staleTime: 5 * 60_000,
  });

  // Class batches — pull from the three classes modules.
  const preyouth = useClassBatches("PREYOUTH");
  const baptismal = useClassBatches("BAPTISMAL");
  const ets = useClassBatches("ETS");

  const bandOptions: NamedFilterOption[] = (bands.data ?? []).map((b) => ({
    id: b.id,
    label: b.name,
  }));

  const unitOptions: NamedFilterOption[] = (units.data ?? []).map((u) => ({
    id: u.id,
    label: u.name,
  }));

  const classBatchOptions: NamedFilterOption[] = [
    ...(preyouth.batches ?? []),
    ...(baptismal.batches ?? []),
    ...(ets.batches ?? []),
  ].map((b) => ({
    id: b.id,
    label: `${b.batchCode} (${b.classType})`,
  }));

  return {
    bandOptions,
    unitOptions,
    classBatchOptions,
    isLoading: bands.isLoading || units.isLoading,
  };
}
