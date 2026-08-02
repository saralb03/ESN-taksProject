$(function () {
    const $form = $('#task-form');
    const $input = $('#task-title');
    const $statusSelect = $('#task-completed');
    const $list = $('#task-list');
    const $feedback = $('#feedback');
    const $filterButtons = $('.filter-btn');
    const csrfToken = $('meta[name="csrf-token"]').attr('content');

    let currentFilter = 'all';

    $.ajaxSetup({
        headers: {
            'X-CSRF-TOKEN': csrfToken,
            'X-Requested-With': 'XMLHttpRequest',
        },
    });

    // Escape user-supplied text before it is injected into HTML templates.
    function escapeHtml(value) {
        return $('<div>').text(value).html();
    }

    function showMessage(message, type = 'success') {
        $feedback
            .removeClass('d-none alert-success alert-danger')
            .addClass(`alert alert-${type}`)
            .text(message);
    }

    function syncEmptyState() {
        const $emptyState = $('#empty-state');
        const hasVisibleTasks = $list.find('.task-item').filter(function () {
            return $(this).css('display') !== 'none';
        }).length > 0;

        if (!hasVisibleTasks) {
            if ($emptyState.length === 0) {
                $list.append(`
                    <div id="empty-state" class="text-center text-muted py-5">
                        No tasks to show.
                    </div>
                `);
            }
        } else {
            $emptyState.remove();
        }
    }

    function applyFilter() {
        $list.find('.task-item').each(function () {
            const $item = $(this);
            const completed = $item.data('completed') == 1;
            const visible = currentFilter === 'all'
                || (currentFilter === 'completed' && completed)
                || (currentFilter === 'pending' && !completed);

            $item.toggle(visible);
        });

        syncEmptyState();
    }

    function taskItemHtml(task) {
        const title = escapeHtml(task.title);

        return `
            <div class="task-item card border-0 shadow-sm" data-task-id="${task.id}" data-completed="${task.completed ? 1 : 0}">
                <div class="card-body d-flex justify-content-between align-items-center">
                    <div class="flex-grow-1 me-3">
                        <div class="task-title fw-semibold ${task.completed ? 'text-decoration-line-through text-muted' : ''}">${title}</div>
                        <div class="task-status small ${task.completed ? 'text-success' : 'text-warning'}">${task.completed ? 'Completed' : 'Pending'}</div>
                    </div>
                    <div class="d-flex gap-2">
                        <button type="button" class="btn btn-sm btn-outline-secondary edit-btn">Edit</button>
                        <button type="button" class="btn btn-sm ${task.completed ? 'btn-outline-success' : 'btn-success'} toggle-btn">${task.completed ? 'Undo' : 'Done'}</button>
                        <button type="button" class="btn btn-sm btn-outline-danger delete-btn">Delete</button>
                    </div>
                </div>
            </div>
        `;
    }

    $filterButtons.on('click', function () {
        currentFilter = $(this).data('filter');
        $filterButtons.removeClass('active');
        $(this).addClass('active');
        applyFilter();
    });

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
                $list.prepend(taskItemHtml(task));

                $input.val('');
                applyFilter();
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

                $item.data('completed', task.completed ? 1 : 0);
                $item.attr('data-completed', task.completed ? 1 : 0);

                $title.toggleClass('text-decoration-line-through text-muted', task.completed);
                $status
                    .text(task.completed ? 'Completed' : 'Pending')
                    .removeClass('text-success text-warning')
                    .addClass(task.completed ? 'text-success' : 'text-warning');

                $button
                    .text(task.completed ? 'Undo' : 'Done')
                    .removeClass('btn-success btn-outline-success')
                    .addClass(task.completed ? 'btn-outline-success' : 'btn-success');

                applyFilter();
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

    // Replace a task's title with an inline input so it can be renamed.
    $(document).on('click', '.edit-btn', function () {
        const $button = $(this);
        const $item = $button.closest('.task-item');
        const $title = $item.find('.task-title');

        if ($item.find('.edit-input').length > 0) {
            return;
        }

        const currentTitle = $title.text().trim();

        $title.hide().after(`
            <div class="input-group input-group-sm edit-input">
                <input type="text" class="form-control" value="${escapeHtml(currentTitle)}" maxlength="255">
                <button type="button" class="btn btn-outline-primary save-edit-btn">Save</button>
                <button type="button" class="btn btn-outline-secondary cancel-edit-btn">Cancel</button>
            </div>
        `);

        $item.find('.edit-input input').trigger('focus').trigger('select');
    });

    $(document).on('click', '.cancel-edit-btn', function () {
        const $item = $(this).closest('.task-item');
        $item.find('.edit-input').remove();
        $item.find('.task-title').show();
    });

    $(document).on('click', '.save-edit-btn', function () {
        const $item = $(this).closest('.task-item');
        const taskId = $item.data('task-id');
        const $editInput = $item.find('.edit-input input');
        const title = $editInput.val().trim();

        if (!title) {
            showMessage('Please enter a task name.', 'danger');
            return;
        }

        $.ajax({
            url: `/tasks/${taskId}`,
            type: 'PUT',
            data: { title },
            success: function (task) {
                $item.find('.task-title').text(task.title).show();
                $item.find('.edit-input').remove();
                showMessage('Task updated successfully.', 'success');
            },
            error: function (xhr) {
                const message = xhr.responseJSON?.message || 'Unable to update the task.';
                showMessage(message, 'danger');
            },
        });
    });

    $(document).on('keydown', '.edit-input input', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            $(this).closest('.task-item').find('.save-edit-btn').trigger('click');
        } else if (event.key === 'Escape') {
            $(this).closest('.task-item').find('.cancel-edit-btn').trigger('click');
        }
    });

    // Initialize the empty-state on first load.
    syncEmptyState();
});
