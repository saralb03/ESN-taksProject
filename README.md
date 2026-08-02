# Task Manager

A simple Laravel 13 task manager built with Bootstrap and jQuery for the front-end.

## Features
- View all tasks on the home page
- Add tasks via AJAX without reloading the page
- Edit a task's title via AJAX (inline editing)
- Toggle completed state via AJAX
- Delete tasks via AJAX
- Filter tasks by all / pending / completed
- Set a default status (pending/completed) applied to newly added tasks

## Run locally
1. Install dependencies:
   ```bash
   composer install
   ```
2. Create and configure your database in the .env file.
3. Run the migrations:
   ```bash
   php artisan migrate
   ```
4. Start the app:
   ```bash
   php artisan serve
   ```
5. Open http://localhost:8000
