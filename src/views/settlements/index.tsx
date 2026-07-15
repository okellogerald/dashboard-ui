"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Settlement } from "@temboplus/tembo-dashboard";
import { SETTLEMENT_ACTION, SETTLEMENT_STATUS } from "@temboplus/tembo-dashboard";
import { Landmark, Loader2 } from "lucide-react";
import * as React from "react";
import { AuthQueries } from "@/domains/auth/queries";
import { canActionSettlement, canInitiateSettlement } from "@/domains/settlement/permissions";
import { SettlementQueries, settlementQueryKeys } from "@/domains/settlement/queries";
import { SETTLEMENT_STATUS_FILTERS, type SettlementStatusFilter } from "@/domains/settlement/types";
import { useActionSettlement } from "@/flows/action-settlement";
import { useInitiateSettlement } from "@/flows/initiate-settlement";
import { useViewSettlementDetails } from "@/flows/view-settlement-details";
import { useViewSettlementInfo } from "@/flows/view-settlement-info";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { SettlementsTable } from "@/views/settlements/components/settlements-table";
import { SettlementsTopbar } from "@/views/settlements/components/settlements-topbar";

const EMPTY_SETTLEMENTS: Settlement[] = [];
const SETTLEMENTS_COLUMN_CONTROLS_ID = "settlements-column-controls";

export function SettlementsView() {
  const queryClient = useQueryClient();
  const sessionQuery = AuthQueries.useFetchSession();
  const initiateSettlement = useInitiateSettlement();
  const actionSettlement = useActionSettlement();
  const viewSettlementDetails = useViewSettlementDetails();
  const viewSettlementInfo = useViewSettlementInfo();

  const [statusFilter, setStatusFilter] = React.useState<SettlementStatusFilter>("ALL");

  // Always fetch the full list so the Pending tab count stays available on
  // every tab; status filtering happens client-side.
  const settlementsQuery = SettlementQueries.useFetchSettlements();
  const allSettlements = settlementsQuery.data ?? EMPTY_SETTLEMENTS;

  const settlements = React.useMemo(
    () =>
      statusFilter === "ALL"
        ? allSettlements
        : allSettlements.filter((settlement) => settlement.status === statusFilter),
    [allSettlements, statusFilter],
  );

  const user = sessionQuery.data;
  const canInitiate = canInitiateSettlement(user);
  const canAction = canActionSettlement(user);

  const pendingCount = React.useMemo(
    () => allSettlements.filter((settlement) => settlement.isPending()).length,
    [allSettlements],
  );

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
        isRefreshing={settlementsQuery.isFetching}
        onInitiate={() => {
          void initiateSettlement.start();
        }}
        onRefresh={() => {
          void refreshSettlements();
        }}
        onShowInfo={() => {
          void viewSettlementInfo.start();
        }}
      />
      <div className="h-full overflow-visible p-4">
        <Card className="flex h-full gap-2 min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          <CardHeader className="flex shrink-0 flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Tabs
                onValueChange={(next) => {
                  setStatusFilter(next as SettlementStatusFilter);
                }}
                value={statusFilter}
              >
                <TabsList className="h-7" variant="line">
                  {SETTLEMENT_STATUS_FILTERS.map((filter) => (
                    <TabsTrigger
                      className="h-7 px-1 text-sm font-medium"
                      key={filter.value}
                      value={filter.value}
                    >
                      {filter.label}
                      {filter.value === SETTLEMENT_STATUS.PENDING && pendingCount > 0 ? (
                        <Badge className="ml-1 bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                          {pendingCount}
                        </Badge>
                      ) : null}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <div className="flex w-full justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="contents" id={SETTLEMENTS_COLUMN_CONTROLS_ID} />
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
                          {statusFilter === "ALL"
                            ? "No settlements yet."
                            : "No settlements match this status."}
                        </p>
                        {statusFilter === "ALL" ? (
                          <p className="text-xs text-muted-foreground">
                            Settlements you initiate will appear here.
                          </p>
                        ) : null}
                      </div>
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
    </>
  );
}
