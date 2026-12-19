import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BoardColumn, Label, Task as ApiTask } from '@/api/model';
import { getGetProjectByIdQueryKey } from '@/api/generated/projects/projects';
import { useMoveTask } from '@/hooks/api/useMoveTask';
import {
  useCreateColumn,
  useDeleteColumn,
  useReorderColumns,
  useSetTaskLabels,
  useUpdateColumn
} from '@/hooks/api/useBoardMutations';
import { columnKey, getTaskColumnPosition, groupTasksByColumn } from '@/lib/projectUtils';
import {
  listAssignees,
  matchesBoardFilters,
  readBoardFilters,
  writeBoardFilters
} from '@/lib/boardFilters';
import { TaskPriority } from '../TaskPriorityTag/constants';
import ColumnDialog from '../BoardColumns/ColumnDialog';
import ColumnMenu from '../BoardColumns/ColumnMenu';
import DeleteColumnDialog from '../BoardColumns/DeleteColumnDialog';
import LabelsDialog from '../BoardLabels/LabelsDialog';
import BoardToolbar from './BoardToolbar';
import { BoardFilters, Task as LocalTask } from './types';
import { TaskList } from './TaskList';

const toLocalPriority = (priority?: string): TaskPriority | undefined =>
  priority ? (priority.toLowerCase() as TaskPriority) : undefined;

const mapApiTaskToLocal =
  (fallbackColumn: number | undefined) =>
  (task: ApiTask, index: number): LocalTask => ({
    id: task.id,
    title: task.title,
    status: columnKey(task.columnId ?? fallbackColumn ?? 0),
    dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    assignee: task.assignee ?? { id: 0, name: 'Unassigned' },
    priority: toLocalPriority(task.priority),
    labelIds: task.labelIds ?? [],
    order: task.order ?? index
  });

interface ProjectDetailsContentProps {
  projectId: number;
  tasks: ApiTask[];
  columns: BoardColumn[];
  labels: Label[];
  /** Owner, editor or admin: may change columns and labels */
  canEdit: boolean;
}

/**
 * The kanban board: columns from the API, cards you can drag between them,
 * filters kept in the page address, and (with edit access) column and label
 * setup.
 */
const ProjectDetailsContent = ({
  projectId,
  tasks: apiTasks,
  columns,
  labels,
  canEdit
}: ProjectDetailsContentProps) => {
  const toLocal = useMemo(() => mapApiTaskToLocal(columns[0]?.id), [columns]);
  const [boardTasks, setBoardTasks] = useState<LocalTask[]>(() => apiTasks.map(toLocal));
  const queryClient = useQueryClient();
  const { mutate: moveTask } = useMoveTask();
  const createColumn = useCreateColumn();
  const updateColumn = useUpdateColumn();
  const { mutate: reorderColumns } = useReorderColumns();
  const deleteColumn = useDeleteColumn();
  const { mutate: setTaskLabels } = useSetTaskLabels();

  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => readBoardFilters(searchParams), [searchParams]);
  const setFilters = (next: BoardFilters) =>
    setSearchParams((prev) => writeBoardFilters(prev, next), { replace: true });

  const [labelsOpen, setLabelsOpen] = useState(false);
  const [addingColumn, setAddingColumn] = useState(false);
  const [editingColumn, setEditingColumn] = useState<BoardColumn | null>(null);
  const [deletingColumn, setDeletingColumn] = useState<BoardColumn | null>(null);

  // The latest board and the board as it was when the current drag began
  const boardRef = useRef(boardTasks);
  const beforeDragRef = useRef<LocalTask[] | null>(null);
  useLayoutEffect(() => {
    boardRef.current = boardTasks;
  }, [boardTasks]);

  // Tasks the API knows about. Tasks added on this board only live on screen.
  const savedIds = useMemo(() => new Set(apiTasks.map((t) => t.id)), [apiTasks]);
  const isSaved = useCallback((task: LocalTask) => savedIds.has(task.id), [savedIds]);

  // Column and label changes come back as a new task list: show it, unless a
  // card is being dragged right now. Cards added only on screen stay.
  useEffect(() => {
    if (beforeDragRef.current) return;
    setBoardTasks((prev) => [...apiTasks.map(toLocal), ...prev.filter((t) => !savedIds.has(t.id))]);
  }, [apiTasks, toLocal, savedIds]);

  const handleDragStart = useCallback(() => {
    beforeDragRef.current = boardRef.current;
  }, []);

  const saveMove = useCallback(
    (taskId: number, before: LocalTask[]) => {
      const from = getTaskColumnPosition(before, taskId, isSaved);
      const to = getTaskColumnPosition(boardRef.current, taskId, isSaved);
      if (!from || !to || (from.status === to.status && from.index === to.index)) return;

      moveTask(
        { projectId, taskId, data: { columnId: Number(to.status), index: to.index } },
        {
          onError: () => {
            setBoardTasks(before);
            toast.error("Couldn't save that move", {
              description:
                'The card went back to where it was. Check your connection and try again.'
            });
            void queryClient.invalidateQueries({ queryKey: getGetProjectByIdQueryKey(projectId) });
          }
        }
      );
    },
    [isSaved, moveTask, projectId, queryClient]
  );

  const handleDragEnd = useCallback(
    (taskId: number) => {
      const before = beforeDragRef.current;
      beforeDragRef.current = null;
      if (!before || !savedIds.has(taskId)) return;
      // react-dnd calls this right after the drop handlers, before React has
      // rendered the card's last move, so read the board once it has
      setTimeout(() => saveMove(taskId, before), 0);
    },
    [saveMove, savedIds]
  );

  const handleLabelsChange = useCallback(
    (taskId: number, labelIds: number[]) =>
      setTaskLabels({ projectId, taskId, data: { labelIds } }),
    [projectId, setTaskLabels]
  );
  const openLabels = useCallback(() => setLabelsOpen(true), []);

  const moveColumn = (index: number, direction: -1 | 1) => {
    const ids = columns.map((c) => c.id);
    [ids[index], ids[index + direction]] = [ids[index + direction], ids[index]];
    reorderColumns({ projectId, data: { columnIds: ids } });
  };

  const columnKeys = useMemo(() => columns.map((c) => columnKey(c.id)), [columns]);
  const columnTasks = useMemo(
    () => groupTasksByColumn(boardTasks, columnKeys),
    [boardTasks, columnKeys]
  );
  const labelsById = useMemo(() => new Map(labels.map((l) => [l.id, l])), [labels]);
  const assignees = useMemo(() => listAssignees(boardTasks), [boardTasks]);
  const isVisible = useCallback((task: LocalTask) => matchesBoardFilters(task, filters), [filters]);
  const shownCount = boardTasks.filter(isVisible).length;

  return (
    <>
      <BoardToolbar
        filters={filters}
        onFiltersChange={setFilters}
        assignees={assignees}
        labels={labels}
        shownCount={shownCount}
        totalCount={boardTasks.length}
        canEdit={canEdit}
        onManageLabels={openLabels}
        onAddColumn={() => setAddingColumn(true)}
      />
      <div className="task-list grid snap-x grid-flow-col auto-cols-[minmax(17rem,1fr)] gap-4 overflow-x-auto pb-2 [&>*]:snap-start">
        {columns.map((column, index) => (
          <TaskList
            key={column.id}
            title={column.name}
            statusKey={columnKey(column.id)}
            category={column.category}
            columnTasks={columnTasks[columnKey(column.id)] ?? []}
            isVisible={isVisible}
            labelsById={labelsById}
            canEdit={canEdit}
            onLabelsChange={handleLabelsChange}
            onManageLabels={openLabels}
            setBoardTasks={setBoardTasks}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            menu={
              canEdit && (
                <ColumnMenu
                  columnName={column.name}
                  canMoveLeft={index > 0}
                  canMoveRight={index < columns.length - 1}
                  canDelete={columns.length > 1}
                  onEdit={() => setEditingColumn(column)}
                  onMove={(direction) => moveColumn(index, direction)}
                  onDelete={() => setDeletingColumn(column)}
                />
              )
            }
          />
        ))}
      </div>

      {canEdit && (
        <>
          <LabelsDialog
            projectId={projectId}
            labels={labels}
            open={labelsOpen}
            onOpenChange={setLabelsOpen}
          />
          <ColumnDialog
            open={addingColumn}
            onOpenChange={setAddingColumn}
            title="Add column"
            submitText="Add column"
            isPending={createColumn.isPending}
            onSubmit={(data) =>
              createColumn.mutate({ projectId, data }, { onSuccess: () => setAddingColumn(false) })
            }
          />
          <ColumnDialog
            open={!!editingColumn}
            onOpenChange={(open) => !open && setEditingColumn(null)}
            title="Edit column"
            submitText="Save"
            initial={editingColumn ?? undefined}
            isPending={updateColumn.isPending}
            onSubmit={(data) =>
              editingColumn &&
              updateColumn.mutate(
                { projectId, columnId: editingColumn.id, data },
                { onSuccess: () => setEditingColumn(null) }
              )
            }
          />
          {deletingColumn && (
            <DeleteColumnDialog
              open
              column={deletingColumn}
              otherColumns={columns.filter((c) => c.id !== deletingColumn.id)}
              taskCount={columnTasks[columnKey(deletingColumn.id)]?.length ?? 0}
              isPending={deleteColumn.isPending}
              onCancel={() => setDeletingColumn(null)}
              onConfirm={(moveTasksTo) =>
                deleteColumn.mutate(
                  {
                    projectId,
                    columnId: deletingColumn.id,
                    params: moveTasksTo ? { moveTasksTo } : undefined
                  },
                  { onSuccess: () => setDeletingColumn(null) }
                )
              }
            />
          )}
        </>
      )}
    </>
  );
};

export default ProjectDetailsContent;
