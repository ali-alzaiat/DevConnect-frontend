import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';
import { NewTaskButton } from './NewTaskButton';

const validationError = (messages: string[]) =>
  new AxiosError('Bad Request', '400', undefined, undefined, {
    status: 400,
    statusText: 'Bad Request',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { message: messages, statusCode: 400 }
  });

const openAndFill = (title: string) => {
  fireEvent.click(screen.getByRole('button', { name: 'Add task' }));
  fireEvent.change(screen.getByPlaceholderText('What needs doing?'), {
    target: { value: title }
  });
  fireEvent.click(screen.getAllByRole('button', { name: 'Add task' }).at(-1)!);
};

describe('NewTaskButton', () => {
  it('saves the task and closes the dialog', async () => {
    const onAddTask = vi.fn().mockResolvedValue(undefined);
    render(<NewTaskButton statusKey="in-progress" onAddTask={onAddTask} />);

    openAndFill('  Write the release notes ');

    await waitFor(() => expect(onAddTask).toHaveBeenCalledTimes(1));
    expect(onAddTask.mock.calls[0][0].title).toBe('Write the release notes');
    expect(onAddTask.mock.calls[0][1]).toBe('in-progress');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('sends the default type, priority and no assignee', async () => {
    const onAddTask = vi.fn().mockResolvedValue(undefined);
    render(
      <NewTaskButton
        statusKey="to-do"
        onAddTask={onAddTask}
        members={[{ id: 1, name: 'Ali Alzaiat', role: 'OWNER' }]}
      />
    );

    openAndFill('Write docs');

    await waitFor(() => expect(onAddTask).toHaveBeenCalledTimes(1));
    expect(onAddTask.mock.calls[0][0]).toMatchObject({
      priority: 'medium',
      type: 'feature',
      assigneeId: null
    });
  });

  it('does not call the API for a blank title', async () => {
    const onAddTask = vi.fn();
    render(<NewTaskButton statusKey="to-do" onAddTask={onAddTask} />);

    openAndFill('   ');

    expect(await screen.findByText('Task title is required')).toBeTruthy();
    expect(onAddTask).not.toHaveBeenCalled();
  });

  it('shows API validation errors on the form and stays open', async () => {
    const onAddTask = vi
      .fn()
      .mockRejectedValue(
        validationError(['Task title must be 191 characters or fewer', 'Project is archived'])
      );
    render(<NewTaskButton statusKey="to-do" onAddTask={onAddTask} />);

    openAndFill('A task');

    expect(await screen.findByText('Task title must be 191 characters or fewer')).toBeTruthy();
    expect(screen.getByText('Project is archived')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });
});
