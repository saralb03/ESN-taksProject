<?php

namespace App\Http\Controllers;

use App\Models\Settings;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    /**
     * Store or update the default status used for new tasks.
     */
    public function storeDefaultTaskStatus(Request $request)
    {
        $settings = Settings::query()->firstOrCreate([]);
        $settings->update(['default_task_status' => $request->boolean('default_task_status')]);

        return response()->json($settings);
    }
}
