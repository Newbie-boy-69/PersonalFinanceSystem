<?php

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Schema::dropIfExists('transactions');
    Schema::dropIfExists('savings_goals');
    Schema::dropIfExists('categories');
    Schema::dropIfExists('users');

    Schema::create('users', function (Blueprint $table) {
        $table->id();
        $table->string('name');
        $table->string('email')->unique();
        $table->string('password');
        $table->timestamps();
    });

    Schema::create('transactions', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('user_id');
        $table->unsignedBigInteger('category_id')->nullable();
        $table->string('title');
        $table->string('type');
        $table->decimal('amount', 12, 2);
        $table->text('description')->nullable();
        $table->date('transaction_date');
        $table->timestamps();
    });

    Schema::create('categories', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('user_id');
        $table->string('name');
        $table->string('type');
        $table->timestamps();
    });

    Schema::create('savings_goals', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('user_id');
        $table->decimal('current_amount', 12, 2)->default(0);
        $table->timestamps();
    });
});

test('dashboard receives scoped cash flow and recent transaction fields in the expected order', function () {
    $owner = User::create(['name' => 'Owner', 'email' => 'owner@example.test', 'password' => Hash::make('password')]);
    $otherUser = User::create(['name' => 'Other', 'email' => 'other@example.test', 'password' => Hash::make('password')]);
    $salary = Category::create(['user_id' => $owner->id, 'name' => 'Salary', 'type' => 'income']);
    $groceries = Category::create(['user_id' => $owner->id, 'name' => 'Groceries', 'type' => 'expense']);

    Transaction::create([
        'user_id' => $owner->id,
        'category_id' => $salary->id,
        'title' => 'Payday',
        'type' => 'income',
        'amount' => '125.50',
        'description' => 'Private description',
        'transaction_date' => '2026-06-08',
    ]);

    Transaction::create([
        'user_id' => $owner->id,
        'category_id' => $groceries->id,
        'title' => 'Groceries',
        'type' => 'expense',
        'amount' => '21.30',
        'description' => 'Private description',
        'transaction_date' => '2026-06-10',
    ]);

    Transaction::create([
        'user_id' => $otherUser->id,
        'title' => 'Other user title',
        'type' => 'expense',
        'amount' => '900.00',
        'description' => 'Other user description',
        'transaction_date' => '2026-06-11',
    ]);

    $this->actingAs($owner)
        ->get('/dashboard')
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('cashFlowTransactions', 2)
            ->has('cashFlowTransactions.0', 3)
            ->where('cashFlowTransactions.0.transaction_date', '2026-06-08')
            ->where('cashFlowTransactions.0.type', 'income')
            ->where('cashFlowTransactions.0.amount', 125.5)
            ->missing('cashFlowTransactions.0.title')
            ->missing('cashFlowTransactions.0.description')
            ->missing('cashFlowTransactions.0.user_id')
            ->has('recentTransactions', 2)
            ->has('recentTransactions.0', 6)
            ->where('recentTransactions.0.title', 'Groceries')
            ->where('recentTransactions.0.category', 'Groceries')
            ->where('recentTransactions.0.transaction_date', '2026-06-10')
            ->where('recentTransactions.0.type', 'expense')
            ->where('recentTransactions.0.amount', 21.3)
            ->where('recentTransactions.1.title', 'Payday')
            ->where('recentTransactions.1.category', 'Salary')
            ->missing('recentTransactions.0.description')
            ->missing('recentTransactions.0.user_id')
            ->missing('recentTransactions.0.category_id')
        );
});
