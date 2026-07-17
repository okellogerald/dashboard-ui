"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Settlement, Wallet } from "@temboplus/tembo-dashboard";
import { SETTLEMENT_ACTION } from "@temboplus/tembo-dashboard";
import { Filter, Landmark, Loader2, RotateCw } from "lucide-react";
import * as React from "react";
import { AuthQueries } from "@/domains/auth/queries";
import {
  getSettlementActiveFilterCount,
  INITIAL_SETTLEMENT_FILTERS,
  type SettlementFilterState,
  settlementMatchesFilters,
} from "@/domains/settlement/filters";
import { canActionSettlement, canInitiateSettlement } from "@/domains/settlement/permissions";
import { SettlementQueries, settlementQueryKeys } from "@/domains/settlement/queries";
import { WalletQueries } from "@/domains/wallet/queries";
import { useActionSettlement } from "@/flows/action-settlement";
import { useInitiateSettlement } from "@/flows/initiate-settlement";
import { useViewSettlementDetails } from "@/flows/view-settlement-details";
import { useViewSettlementInfo } from "@/flows/view-settlement-info";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { SettlementsFiltersSheet } from "@/views/settlements/components/settlements-filters-sheet";
import { SettlementsTable } from "@/views/settlements/components/settlements-table";
import { SettlementsTopbar } from "@/views/settlements/components/settlements-topbar";

const EMPTY_SETTLEMENTS: Settlement[] = [];
const EMPTY_WALLETS: Wallet[] = [];
const SETTLEMENTS_COLUMN_CONTROLS_ID = "settlements-column-controls";

export function SettlementsView() {
  const queryClient = useQueryClient();
  const sessionQuery = AuthQueries.useFetchSession();
  const initiateSettlement = useInitiateSettlement();
  const actionSettlement = useActionSettlement();
  const viewSettlementDetails = useViewSettlementDetails();
  const viewSettlementInfo = useViewSettlementInfo();

  const [filters, setFilters] = React.useState<SettlementFilterState>(INITIAL_SETTLEMENT_FILTERS);
  const [draftFilters, setDraftFilters] = React.useState<SettlementFilterState>(
    INITIAL_SETTLEMENT_FILTERS,
  );
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false);

  // Fetch the full list once; all filtering (wallet, amount, status) happens
  // client-side through the filter sheet.
  const settlementsQuery = SettlementQueries.useFetchSettlements();
  const allSettlements = settlementsQuery.data ?? EMPTY_SETTLEMENTS;

  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;

  const activeFilterCount = getSettlementActiveFilterCount(filters);

  const settlements = React.useMemo(
    () => allSettlements.filter((settlement) => settlementMatchesFilters(settlement, filters)),
    [allSettlements, filters],
  );

  function openFiltersPanel() {
    setDraftFilters(filters);
    setIsFiltersOpen(true);
  }

  function applyFilters() {
    setFilters(draftFilters);
    setIsFiltersOpen(false);
  }

  function resetFilters() {
    setDraftFilters(INITIAL_SETTLEMENT_FILTERS);
    setFilters(INITIAL_SETTLEMENT_FILTERS);
    setIsFiltersOpen(false);
  }

  const user = sessionQuery.data;
  const canInitiate = canInitiateSettlement(user);
  const canAction = canActionSettlement(user);

  const isInitialLoading = settlementsQuery.isLoading;
  const shouldShowState = isInitialLoading || settlementsQuery.isError || settlements.length === 0;

  async function refreshSettlements() {
    await queryClient.invalidateQueries({ queryKey: settlementQueryKeys.all });
  }

  function openSettlement(settlement: Settlement) {
    void viewSettlementDetails.start({ settlement });
  }

  function approveSettlement(settlement: Settlement) {
    void actionSettlement.start({ action: SETTLEMENT_ACTION.APPROVED, settlement });
  }

  function rejectSettlement(settlement: Settlement) {
    void actionSettlement.start({ action: SETTLEMENT_ACTION.REJECTED, settlement });
  }

  return (
    <>
      <SettlementsTopbar
        canInitiate={canInitiate}
        onInitiate={() => {
          void initiateSettlement.start();
        }}
        onShowInfo={() => {
          void viewSettlementInfo.start();
        }}
      />
      <div className="h-full overflow-visible p-4">
        <Card className="flex h-full gap-2 min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          <CardHeader className="flex shrink-0 flex-col gap-4">
            <div className="flex w-full items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="contents" id={SETTLEMENTS_COLUMN_CONTROLS_ID} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={openFiltersPanel} size="sm" variant="outline">
                  <Filter className="size-4" />
                  Filters
                  {activeFilterCount ? (
                    <Badge
                      className="ml-1 border-primary/20 bg-primary/10 text-primary"
                      variant="outline"
                    >
                      {activeFilterCount}
                    </Badge>
                  ) : null}
                </Button>
                <Button
                  aria-label="Refresh settlements"
                  disabled={settlementsQuery.isFetching}
                  onClick={() => {
                    void refreshSettlements();
                  }}
                  size="sm"
                  title="Refresh settlements"
                  variant="outline"
                >
                  <RotateCw
                    className={settlementsQuery.isFetching ? "size-4 animate-spin" : "size-4"}
                  />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="min-h-0 flex-1 overflow-hidden rounded-lg border">
              {shouldShowState ? (
                <div className="flex h-full min-h-72 items-center justify-center px-4 py-10 text-center">
                  {isInitialLoading ? (
                    <div className="inline-flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      Loading settlements…
                    </div>
                  ) : settlementsQuery.isError ? (
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-sm font-medium text-foreground">
                        Couldn&apos;t load settlements.
                      </p>
                      {settlementsQuery.error.message ? (
                        <p className="max-w-md text-xs text-muted-foreground">
                          {settlementsQuery.error.message}
                        </p>
                      ) : null}
                      <Button
                        onClick={() => {
                          void refreshSettlements();
                        }}
                        size="sm"
                        variant="outline"
                      >
                        Retry
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                        <Landmark className="size-5 text-muted-foreground" />
                      </div>

                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">
                          {activeFilterCount > 0
                            ? "No settlements match your filters."
                            : "No settlements yet."}
                        </p>
                        {activeFilterCount === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            Settlements you initiate will appear here.
                          </p>
                        ) : null}
                      </div>
                      {activeFilterCount > 0 ? (
                        <Button onClick={resetFilters} size="sm" variant="outline">
                          Clear filters
                        </Button>
                      ) : null}
                    </div>
                  )}
                </div>
              ) : (
                <SettlementsTable
                  canAction={canAction}
                  columnControlsId={SETTLEMENTS_COLUMN_CONTROLS_ID}
                  onApprove={approveSettlement}
                  onOpenSettlement={openSettlement}
                  onReject={rejectSettlement}
                  settlements={settlements}
                />
              )}
            </div>

            <div className="flex shrink-0 flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {settlements.length} {settlements.length === 1 ? "entry" : "entries"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <SettlementsFiltersSheet
        draftFilters={draftFilters}
        onApply={applyFilters}
        onClose={() => setIsFiltersOpen(false)}
        onReset={resetFilters}
        open={isFiltersOpen}
        setDraftFilters={setDraftFilters}
        wallets={wallets}
      />
    </>
  );
}
