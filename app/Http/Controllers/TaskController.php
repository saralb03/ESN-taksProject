<?php

namespace App\Http\Controllers;

use App\Models\Settings;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Show the task dashboard.
     */
    public function index()
    {
        $tasks = Task::latest()->get();
        $defaultTaskStatus = Settings::query()->value('default_task_status') ?? false;

        return view('tasks.index', compact('tasks', 'defaultTaskStatus'));
    }

    /**
     * Create a new task through AJAX.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $defaultTaskStatus = Settings::query()->value('default_task_status') ?? false;
        $completed = $request->has('completed')
            ? $request->boolean('completed')
            : (bool) $defaultTaskStatus;

        $task = Task::create([
            'title' => trim($data['title']),
            'completed' => $completed,
        ]);

        return response()->json($task);
    }

    /**
     * Update a task's title through AJAX.
     */
    public function update(Request $request, Task $task)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $task->update(['title' => trim($data['title'])]);

        return response()->json($task->fresh());
    }

    /**
     * Toggle a task between completed and pending state.
     */
    public function toggle(Task $task)
    {
        $task->update(['completed' => ! $task->completed]);

        return response()->json($task->fresh());
    }

    /**
     * Delete a task through AJAX.
     */
    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(['success' => true]);
    }
}
