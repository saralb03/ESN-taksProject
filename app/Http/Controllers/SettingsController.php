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
        $data = $request->input('default_task_status');
        $booleanValue = $data === '1' || $data === true || $data === 'true';

        $settings = Settings::query()->firstOrCreate([]);
        $settings->update(['default_task_status' => $booleanValue]);

        return response()->json($settings);
    }
}
