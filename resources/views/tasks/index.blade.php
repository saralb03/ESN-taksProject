<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Task Manager</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="{{ asset('css/app.css') }}" rel="stylesheet">
</head>
<body>
    <div class="container py-5">
        <div class="row justify-content-center">
            <div class="col-lg-8">
                <div class="card shadow-sm">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h1 class="h3 mb-1">Task Manager</h1>
                                <p class="text-muted mb-0">Keep your work organized with quick task updates.</p>
                            </div>
                        </div>

                        <div id="feedback" class="alert d-none" role="alert"></div>

                        <form id="task-form" class="row g-2 mb-4">
                            <div class="col-md-6">
                                <label for="task-title" class="form-label small text-muted mb-1">Task name</label>
                                <input id="task-title" type="text" class="form-control" name="title" placeholder="Enter a task name" maxlength="255" required>
                            </div>
                            <div class="col-md-3">
                                <label for="task-completed" class="form-label small text-muted mb-1">Default status</label>
                                <select id="task-completed" class="form-select" name="completed">
                                    <option value="0" {{ ! $defaultTaskStatus ? 'selected' : '' }}>Pending</option>
                                    <option value="1" {{ $defaultTaskStatus ? 'selected' : '' }}>Completed</option>
                                </select>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label small mb-1 invisible">Add</label>
                                <button type="submit" class="btn btn-primary w-100">Add Task</button>
                            </div>
                        </form>

                        <div id="task-filters" class="btn-group mb-3" role="group" aria-label="Filter tasks">
                            <button type="button" class="btn btn-sm btn-outline-primary filter-btn active" data-filter="all">All</button>
                            <button type="button" class="btn btn-sm btn-outline-primary filter-btn" data-filter="pending">Pending</button>
                            <button type="button" class="btn btn-sm btn-outline-primary filter-btn" data-filter="completed">Completed</button>
                        </div>

                        <div id="task-list" class="d-grid gap-2">
                            @foreach ($tasks as $task)
                                <div class="task-item card border-0 shadow-sm" data-task-id="{{ $task->id }}" data-completed="{{ $task->completed ? 1 : 0 }}">
                                    <div class="card-body d-flex justify-content-between align-items-center">
                                        <div class="flex-grow-1 me-3">
                                            <div class="task-title fw-semibold {{ $task->completed ? 'text-decoration-line-through text-muted' : '' }}">
                                                {{ $task->title }}
                                            </div>
                                            <div class="task-status small {{ $task->completed ? 'text-success' : 'text-warning' }}">
                                                {{ $task->completed ? 'Completed' : 'Pending' }}
                                            </div>
                                        </div>
                                        <div class="d-flex gap-2">
                                            <button type="button" class="btn btn-sm btn-outline-secondary edit-btn">Edit</button>
                                            <button type="button" class="btn btn-sm {{ $task->completed ? 'btn-outline-success' : 'btn-success' }} toggle-btn">
                                                {{ $task->completed ? 'Undo' : 'Done' }}
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-danger delete-btn">Delete</button>
                                        </div>
                                    </div>
                                </div>
                            @endforeach
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="{{ asset('js/app.js') }}"></script>
</body>
</html>
