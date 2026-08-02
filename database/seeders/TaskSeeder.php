<?php

namespace Database\Seeders;

use App\Models\Task;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $tasks = [
            ['title' => 'Default Task', 'completed' => false],
            ['title' => 'new task', 'completed' => false],
            ['title' => 'new task 2', 'completed' => false],
            ['title' => 'new task 3', 'completed' => true],
            ['title' => 'new task 4', 'completed' => false],
        ];

        foreach ($tasks as $task) {
            Task::create($task);
        }
    }
}
