<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Matches the mock accounts from the front-end so you can log in right away.
        User::create([
            'name' => 'Dr. Alami',
            'email' => 'pharmacien@pharma.ma',
            'password' => '123456',
            'role' => 'pharmacien',
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Sara Benali',
            'email' => 'sara@pharma.ma',
            'password' => '123456',
            'role' => 'assistant',
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Youssef Idrissi',
            'email' => 'youssef@pharma.ma',
            'password' => '123456',
            'role' => 'assistant',
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Hajar Amrani',
            'email' => 'hajar@pharma.ma',
            'password' => '123456',
            'role' => 'assistant',
            'is_active' => false,
        ]);
    }
}
