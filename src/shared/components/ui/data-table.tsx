"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  type Column,
  type ColumnDef,
  type ColumnOrderState,
  type ColumnPinningState,
  type ColumnSizingState,
  flexRender,
  getCoreRowModel,
  type Header,
  type Row,
  type RowData,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { Columns3, GripVertical, Pin, PinOff, RotateCcw } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { UserPreferences, type UserTableLayout } from "@/shared/lib/user-preferences";
import { cn } from "@/shared/lib/utils";

type ColumnMetaAlign = "center" | "left" | "right";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: ColumnMetaAlign;
    cellClassName?: string;
    headerClassName?: string;
    label?: string;
  }
}

type DataTableProps<TData> = {
  columnControlsId?: string;
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  enableColumnControls?: boolean;
  getRowId?: (originalRow: TData, index: number) => string;
  layoutVersion?: number;
  onRowClick?: (row: TData) => void;
  rowClassName?: string | ((row: Row<TData>) => string);
  tableClassName?: string;
  tableId: string;
};

const DEFAULT_LAYOUT_VERSION = 1;
const DEFAULT_PINNING = { left: [], right: [] } satisfies UserTableLayout["columnPinning"];

function getColumnDefId<TData>(column: ColumnDef<TData, unknown>): string | null {
  if (column.id) {
    return column.id;
  }

  if ("accessorKey" in column && typeof column.accessorKey === "string") {
    return column.accessorKey;
  }

  return null;
}

function getLeafColumnIds<TData>(columns: ColumnDef<TData, unknown>[]): string[] {
  return columns.flatMap((column) => {
    if ("columns" in column && column.columns?.length) {
      return getLeafColumnIds(column.columns as ColumnDef<TData, unknown>[]);
    }

    const id = getColumnDefId(column);
    return id ? [id] : [];
  });
}

function completeColumnOrder(columnOrder: string[], columnIds: string[]) {
  const columnIdSet = new Set(columnIds);
  const orderedIds = columnOrder.filter((columnId) => columnIdSet.has(columnId));
  const orderedIdSet = new Set(orderedIds);
  const missingIds = columnIds.filter((columnId) => !orderedIdSet.has(columnId));

  return [...orderedIds, ...missingIds];
}

function sanitizeRecord<TValue>(
  record: Record<string, TValue>,
  columnIds: string[],
): Record<string, TValue> {
  const columnIdSet = new Set(columnIds);
  return Object.fromEntries(
    Object.entries(record).filter(([columnId]) => columnIdSet.has(columnId)),
  );
}

function sanitizePinning(
  pinning: ColumnPinningState,
  columnIds: string[],
): UserTableLayout["columnPinning"] {
  const columnIdSet = new Set(columnIds);
  const left = (pinning.left ?? []).filter((columnId) => columnIdSet.has(columnId));

  return { left, right: [] };
}

function sanitizeLayout(
  layout: UserTableLayout,
  columnIds: string[],
  layoutVersion: number,
): UserTableLayout | null {
  if (layout.v !== layoutVersion) {
    return null;
  }

  const columnVisibility = sanitizeRecord(layout.columnVisibility, columnIds);
  const pinnableColumnIds = columnIds.filter((columnId) => columnVisibility[columnId] !== false);

  return {
    columnOrder: completeColumnOrder(layout.columnOrder, columnIds),
    columnPinning: sanitizePinning(layout.columnPinning, pinnableColumnIds),
    columnSizing: sanitizeRecord(layout.columnSizing, columnIds),
    columnVisibility,
    v: layoutVersion,
  };
}

function getColumnLabel<TData>(column: Column<TData, unknown>) {
  const metaLabel = column.columnDef.meta?.label;
  if (metaLabel) {
    return metaLabel.toUpperCase();
  }

  if (typeof column.columnDef.header === "string") {
    return column.columnDef.header.toUpperCase();
  }

  return column.id.toUpperCase();
}

// Left-aligned header content is offset by the drag handle (size-5 = 20px) plus
// the gap-1 (4px) that precedes the title. Indent left-aligned body cells by the
// same amount so their content lines up with the column title rather than the
// grip icon. Right/center columns need no offset — their content already tracks
// the title. Base cell padding is px-2 (8px); pl-8 (32px) = 8px + 20px + 4px.
const LEFT_CELL_TITLE_OFFSET = "pl-8";

function getAlignClass(align: ColumnMetaAlign | undefined, target: "cell" | "headerContent") {
  if (align === "center") {
    return target === "cell" ? "text-center" : "justify-center text-center";
  }

  if (align === "right") {
    return target === "cell" ? "text-right" : "justify-end text-right";
  }

  return target === "cell" ? `text-left ${LEFT_CELL_TITLE_OFFSET}` : "justify-start text-left";
}

function getPinnedSide(pinning: ColumnPinningState, columnId: string) {
  if (pinning.left?.includes(columnId)) {
    return "left";
  }

  if (pinning.right?.includes(columnId)) {
    return "right";
  }

  return false;
}

function getColumnPinningStyle<TData>(
  column: Column<TData, unknown>,
  placement: "body" | "header",
): React.CSSProperties {
  const pinned = column.getIsPinned();
  const isLastLeftColumn = pinned === "left" && column.getIsLastColumn("left");
  const isFirstRightColumn = pinned === "right" && column.getIsFirstColumn("right");

  return {
    boxShadow: isLastLeftColumn
      ? "-8px 0 8px -8px rgba(15, 23, 42, 0.35) inset"
      : isFirstRightColumn
        ? "8px 0 8px -8px rgba(15, 23, 42, 0.35) inset"
        : undefined,
    left: pinned === "left" ? `${column.getStart("left")}px` : undefined,
    position: pinned ? "sticky" : "relative",
    right: pinned === "right" ? `${column.getAfter("right")}px` : undefined,
    width: column.getSize(),
    zIndex: pinned ? (placement === "header" ? 30 : 20) : placement === "header" ? 10 : 0,
  };
}

function reorderColumnIds(
  columnOrder: string[],
  columnIds: string[],
  activeId: string,
  overId: string,
) {
  const nextOrder = completeColumnOrder(columnOrder, columnIds);
  const oldIndex = nextOrder.indexOf(activeId);
  const newIndex = nextOrder.indexOf(overId);

  if (oldIndex < 0 || newIndex < 0) {
    return nextOrder;
  }

  return arrayMove(nextOrder, oldIndex, newIndex);
}

function ColumnVisibilityMenu<TData>({
  onReset,
  table,
}: {
  onReset: () => void;
  table: ReturnType<typeof useReactTable<TData>>;
}) {
  const visibleColumnCount = table.getVisibleLeafColumns().length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Manage columns"
        className={cn(buttonVariants({ size: "sm", variant: "outline" }), "ml-auto")}
      >
        <Columns3 className="size-4" />
        Columns
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show or hide columns</DropdownMenuLabel>
          {table.getAllLeafColumns().map((column) => {
            const isVisible = column.getIsVisible();
            const isPinned = Boolean(column.getIsPinned());
            const columnLabel = getColumnLabel(column);
            const canToggleVisibility =
              column.getCanHide() && (!isVisible || visibleColumnCount > 1);

            return (
              <div className="flex items-center gap-1" key={column.id}>
                <DropdownMenuCheckboxItem
                  checked={isVisible}
                  className={cn(
                    "min-w-0 flex-1 text-xs",
                    isVisible ? "font-medium" : "font-normal text-muted-foreground",
                  )}
                  disabled={!canToggleVisibility}
                  onCheckedChange={(checked) => {
                    const shouldShowColumn = Boolean(checked);
                    column.toggleVisibility(shouldShowColumn);
                    if (!shouldShowColumn) {
                      column.pin(false);
                    }
                  }}
                >
                  <span className="truncate">{columnLabel}</span>
                </DropdownMenuCheckboxItem>
                <DropdownMenuItem
                  aria-label={isPinned ? `Unpin ${columnLabel}` : `Pin ${columnLabel}`}
                  className={cn(
                    "size-7 justify-center p-0 text-muted-foreground",
                    isVisible && "hover:text-foreground",
                  )}
                  disabled={!isVisible}
                  onClick={() => {
                    column.pin(isPinned ? false : "left");
                  }}
                  title={
                    isVisible ? (isPinned ? "Unpin" : "Pin") : "Show the column before pinning"
                  }
                >
                  {isPinned ? (
                    <PinOff className="size-4 text-primary" />
                  ) : (
                    <Pin className="size-4" />
                  )}
                </DropdownMenuItem>
              </div>
            );
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onReset}>
          <RotateCcw className="size-4" />
          Reset to default
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DraggableTableHead<TData>({ header }: { header: Header<TData, unknown> }) {
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id: header.column.id,
  });
  const columnAlign = header.column.columnDef.meta?.align;
  const columnLabel = getColumnLabel(header.column);
  const pinningStyle = getColumnPinningStyle(header.column, "header");

  return (
    <TableHead
      className={cn(
        "group/header select-none bg-surface dark:bg-secondary",
        header.column.columnDef.meta?.headerClassName,
        isDragging && "opacity-80",
      )}
      colSpan={header.colSpan}
      key={header.id}
      ref={setNodeRef}
      style={{
        ...pinningStyle,
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 50 : pinningStyle.zIndex,
      }}
    >
      <div
        className={cn(
          "relative flex h-9 min-w-0 items-center gap-1 pr-2",
          getAlignClass(columnAlign, "headerContent"),
        )}
      >
        {header.isPlaceholder ? null : (
          <>
            <Button
              {...attributes}
              {...listeners}
              aria-label={`Reorder ${columnLabel}`}
              className="size-5 cursor-grab text-muted-foreground opacity-55 hover:opacity-100 active:cursor-grabbing"
              size="icon-xs"
              title="Drag to reorder"
              type="button"
              variant="ghost"
            >
              <GripVertical className="size-3.5" />
            </Button>
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                columnAlign === "center" && "text-center",
                columnAlign === "right" && "text-right",
              )}
            >
              {typeof header.column.columnDef.header === "string" ||
              header.column.columnDef.meta?.label
                ? columnLabel
                : flexRender(header.column.columnDef.header, header.getContext())}
            </span>
          </>
        )}
        {header.column.getCanResize() ? (
          <button
            aria-label={`Resize ${columnLabel}`}
            className={cn(
              "absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none select-none rounded-full bg-transparent transition-colors hover:bg-primary/40",
              header.column.getIsResizing() && "bg-primary/70",
            )}
            onDoubleClick={() => {
              header.column.resetSize();
            }}
            onClick={(event) => {
              event.preventDefault();
            }}
            onMouseDown={header.getResizeHandler()}
            onTouchStart={header.getResizeHandler()}
            title="Drag to resize. Double click to reset width."
            type="button"
          />
        ) : null}
      </div>
    </TableHead>
  );
}

function getRowClassName<TData>(
  row: Row<TData>,
  rowClassName: DataTableProps<TData>["rowClassName"],
) {
  if (typeof rowClassName === "function") {
    return rowClassName(row);
  }

  return rowClassName;
}

export function DataTable<TData>({
  columnControlsId,
  columns,
  data,
  enableColumnControls = true,
  getRowId,
  layoutVersion = DEFAULT_LAYOUT_VERSION,
  onRowClick,
  rowClassName,
  tableClassName,
  tableId,
}: DataTableProps<TData>) {
  const columnIds = React.useMemo(() => getLeafColumnIds(columns), [columns]);
  const defaultColumnOrder = React.useMemo(() => completeColumnOrder([], columnIds), [columnIds]);
  const [columnOrder, setColumnOrder] = React.useState<ColumnOrderState>(defaultColumnOrder);
  const [columnPinning, setColumnPinning] = React.useState<ColumnPinningState>(DEFAULT_PINNING);
  const [columnSizing, setColumnSizing] = React.useState<ColumnSizingState>({});
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [columnControlsElement, setColumnControlsElement] = React.useState<HTMLElement | null>(
    null,
  );
  const [hasHydratedLayout, setHasHydratedLayout] = React.useState(false);

  React.useEffect(() => {
    setColumnControlsElement(
      enableColumnControls && columnControlsId ? document.getElementById(columnControlsId) : null,
    );
  }, [columnControlsId, enableColumnControls]);

  React.useEffect(() => {
    const storedLayout = UserPreferences.getTableLayout(tableId);
    const sanitizedLayout = storedLayout
      ? sanitizeLayout(storedLayout, columnIds, layoutVersion)
      : null;

    setColumnOrder(sanitizedLayout?.columnOrder ?? defaultColumnOrder);
    setColumnPinning(
      enableColumnControls ? (sanitizedLayout?.columnPinning ?? DEFAULT_PINNING) : DEFAULT_PINNING,
    );
    setColumnSizing(sanitizedLayout?.columnSizing ?? {});
    setColumnVisibility(enableColumnControls ? (sanitizedLayout?.columnVisibility ?? {}) : {});
    setHasHydratedLayout(true);
  }, [columnIds, defaultColumnOrder, enableColumnControls, layoutVersion, tableId]);

  React.useEffect(() => {
    if (!hasHydratedLayout) {
      return;
    }

    const persistTimeout = window.setTimeout(() => {
      const visibleColumnIds = enableColumnControls
        ? columnIds.filter((columnId) => columnVisibility[columnId] !== false)
        : columnIds;
      UserPreferences.setTableLayout(tableId, {
        columnOrder: completeColumnOrder(columnOrder, columnIds),
        columnPinning: enableColumnControls
          ? sanitizePinning(columnPinning, visibleColumnIds)
          : DEFAULT_PINNING,
        columnSizing: sanitizeRecord(columnSizing, columnIds),
        columnVisibility: enableColumnControls ? sanitizeRecord(columnVisibility, columnIds) : {},
        v: layoutVersion,
      });
    }, 150);

    return () => {
      window.clearTimeout(persistTimeout);
    };
  }, [
    columnIds,
    columnOrder,
    columnPinning,
    columnSizing,
    columnVisibility,
    enableColumnControls,
    hasHydratedLayout,
    layoutVersion,
    tableId,
  ]);

  const table = useReactTable({
    columnResizeMode: "onChange",
    columns,
    data,
    defaultColumn: {
      maxSize: 520,
      minSize: 56,
      size: 160,
    },
    getCoreRowModel: getCoreRowModel(),
    getRowId,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    onColumnSizingChange: setColumnSizing,
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      columnOrder,
      columnPinning,
      columnSizing,
      columnVisibility,
    },
  });

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const visibleColumnIds = table.getVisibleLeafColumns().map((column) => column.id);

  function resetLayout() {
    UserPreferences.clearTableLayout(tableId);
    setColumnOrder(defaultColumnOrder);
    setColumnPinning(DEFAULT_PINNING);
    setColumnSizing({});
    setColumnVisibility({});
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);
    const activePinnedSide = getPinnedSide(columnPinning, activeId);
    const overPinnedSide = getPinnedSide(columnPinning, overId);

    if (activePinnedSide !== overPinnedSide) {
      return;
    }

    if (activePinnedSide) {
      setColumnPinning((currentPinning) => {
        const pinnedIds = currentPinning[activePinnedSide] ?? [];
        const oldIndex = pinnedIds.indexOf(activeId);
        const newIndex = pinnedIds.indexOf(overId);

        if (oldIndex < 0 || newIndex < 0) {
          return currentPinning;
        }

        return {
          ...currentPinning,
          [activePinnedSide]: arrayMove(pinnedIds, oldIndex, newIndex),
        };
      });
      return;
    }

    setColumnOrder((currentOrder) => reorderColumnIds(currentOrder, columnIds, activeId, overId));
  }

  const columnControls = enableColumnControls ? (
    <ColumnVisibilityMenu onReset={resetLayout} table={table} />
  ) : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {enableColumnControls && columnControlsId && columnControlsElement
        ? createPortal(columnControls, columnControlsElement)
        : null}
      {enableColumnControls && !columnControlsId ? (
        <div className="flex shrink-0 items-center justify-end border-b bg-card px-3 py-2">
          {columnControls}
        </div>
      ) : null}
      <div className="min-h-0 flex-1">
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} sensors={sensors}>
          <SortableContext items={visibleColumnIds} strategy={horizontalListSortingStrategy}>
            <Table
              className={cn("table-fixed", tableClassName)}
              containerClassName="h-full"
              style={{
                minWidth: table.getTotalSize(),
                width: table.getTotalSize(),
              }}
            >
              <TableHeader className="sticky top-0 z-10 bg-surface shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:bg-secondary dark:shadow-[0_1px_0_rgba(255,255,255,0.05)]">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow className="hover:bg-transparent" key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <DraggableTableHead header={header} key={header.id} />
                    ))}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow
                    className={cn(
                      "group cursor-pointer hover:bg-transparent",
                      !onRowClick && "cursor-default",
                      getRowClassName(row, rowClassName),
                    )}
                    key={row.id}
                    onClick={() => {
                      onRowClick?.(row.original);
                    }}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const pinned = cell.column.getIsPinned();
                      return (
                        <TableCell
                          className={cn(
                            getAlignClass(cell.column.columnDef.meta?.align, "cell"),
                            pinned && "bg-card group-hover:bg-card",
                            cell.column.columnDef.meta?.cellClassName,
                          )}
                          key={cell.id}
                          style={getColumnPinningStyle(cell.column, "body")}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
