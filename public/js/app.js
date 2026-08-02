$(function () {
    const $form = $('#task-form');
    const $input = $('#task-title');
    const $statusSelect = $('#task-completed');
    const $list = $('#task-list');
    const $feedback = $('#feedback');
    const csrfToken = $('meta[name="csrf-token"]').attr('content');

    $.ajaxSetup({
        headers: {
            'X-CSRF-TOKEN': csrfToken,
            'X-Requested-With': 'XMLHttpRequest',
        },
    });

    function showMessage(message, type = 'success') {
        $feedback
            .removeClass('d-none alert-success alert-danger')
            .addClass(`alert alert-${type}`)
            .text(message);
    }

    function syncEmptyState() {
        const $emptyState = $('#empty-state');

        if ($list.find('.task-item').length === 0) {
            if ($emptyState.length === 0) {
                $list.append(`
                    <div id="empty-state" class="text-center text-muted py-5">
                        No tasks yet. Add one above to get started.
                    </div>
                `);
            }
        } else {
            $emptyState.remove();
        }
    }

    $statusSelect.on('change', function () {
        const completed = $statusSelect.val() === '1';

        $.ajax({
            url: '/settings/default-task-status',
            type: 'POST',
            data: { default_task_status: completed },
            success: function () {
                showMessage('Default task status updated.', 'success');
            },
            error: function (xhr) {
                const message = xhr.responseJSON?.message || 'Unable to save the default status.';
                showMessage(message, 'danger');
            },
        });
    });

    $form.on('submit', function (event) {
        event.preventDefault();

        const title = $input.val().trim();
        const completed = $statusSelect.val() === '1';

        if (!title) {
            showMessage('Please enter a task name.', 'danger');
            return;
        }

        $.ajax({
            url: '/tasks',
            type: 'POST',
            data: { title, completed },
            success: function (task) {
                $list.prepend(`
                    <div class="task-item card border-0 shadow-sm" data-task-id="${task.id}">
                        <div class="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <div class="task-title fw-semibold ${task.completed ? 'text-decoration-line-through text-muted' : ''}">${task.title}</div>
                                <div class="task-status small ${task.completed ? 'text-success' : 'text-warning'}">${task.completed ? 'Completed' : 'Pending'}</div>
                            </div>
                            <div class="d-flex gap-2">
                                <button type="button" class="btn btn-sm ${task.completed ? 'btn-outline-success' : 'btn-success'} toggle-btn">${task.completed ? 'Undo' : 'Done'}</button>
                                <button type="button" class="btn btn-sm btn-outline-danger delete-btn">Delete</button>
                            </div>
                        </div>
                    </div>
                `);

                $input.val('');
                $('#empty-state').remove();
                showMessage('Task added successfully.', 'success');
            },
            error: function (xhr) {
                const message = xhr.responseJSON?.message || 'Unable to add the task right now.';
                showMessage(message, 'danger');
            },
        });
    });

    $(document).on('click', '.toggle-btn', function () {
        const $button = $(this);
        const $item = $button.closest('.task-item');
        const taskId = $item.data('task-id');

        $.ajax({
            url: `/tasks/${taskId}/toggle`,
            type: 'POST',
            success: function (task) {
                const $title = $item.find('.task-title');
                const $status = $item.find('.task-status');

                $title.toggleClass('text-decoration-line-through text-muted', task.completed);
                $status
                    .text(task.completed ? 'Completed' : 'Pending')
                    .removeClass('text-success text-warning')
                    .addClass(task.completed ? 'text-success' : 'text-warning');

                $button
                    .text(task.completed ? 'Undo' : 'Done')
                    .removeClass('btn-success btn-outline-success')
                    .addClass(task.completed ? 'btn-outline-success' : 'btn-success');

                showMessage(task.completed ? 'Task marked as completed.' : 'Task marked as pending.', 'success');
            },
            error: function (xhr) {
                const message = xhr.responseJSON?.message || 'Unable to update the task status.';
                showMessage(message, 'danger');
            },
        });
    });

    $(document).on('click', '.delete-btn', function () {
        const $button = $(this);
        const $item = $button.closest('.task-item');
        const taskId = $item.data('task-id');

        if (!window.confirm('Delete this task?')) {
            return;
        }

        $.ajax({
            url: `/tasks/${taskId}`,
            type: 'DELETE',
            success: function () {
                $item.remove();
                syncEmptyState();
                showMessage('Task deleted successfully.', 'success');
            },
            error: function (xhr) {
                const message = xhr.responseJSON?.message || 'Unable to delete the task.';
                showMessage(message, 'danger');
            },
        });
    });

    // Initialize the empty-state on first load.
    syncEmptyState();
});
