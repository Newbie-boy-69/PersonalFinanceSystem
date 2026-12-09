<?php

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->travelTo(Carbon::parse('2026-12-15 12:00:00'));
});

afterEach(function () {
    $this->travelBack();
});

test('dashboard scopes monthly totals and recent transactions to the authenticated user', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $incomeCategory = Category::create(['user_id' => $owner->id, 'name' => 'Salary', 'type' => 'income']);

    for ($day = 1; $day <= 7; $day++) {
        $type = $day % 2 === 0 ? 'expense' : 'income';

        Transaction::create([
            'user_id' => $owner->id,
            'category_id' => $type === 'income' ? $incomeCategory->id : null,
            'title' => "Transaction {$day}",
            'type' => $type,
            'amount' => number_format($day, 2, '.', ''),
            'transaction_date' => sprintf('2026-12-%02d', $day),
        ]);
    }

    Transaction::create([
        'user_id' => $otherUser->id,
        'title' => 'Another user transaction',
        'type' => 'income',
        'amount' => '1000.00',
        'transaction_date' => '2026-12-15',
    ]);

    $response = $this->actingAs($owner)->get('/dashboard');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Dashboard')
        ->has('cashFlowMonthlyTotals', 2)
        ->has('recentTransactions', 5, fn (Assert $page) => $page
            ->where('0.title', 'Transaction 7')
            ->where('0.category', 'Salary')
            ->where('0.type', 'income')
            ->missing('0.description')
            ->missing('0.user_id')
            ->missing('0.category_id')
        )
        ->missing('cashFlowTransactions')
    );

    $monthlyTotals = collect($response->inertiaProps('cashFlowMonthlyTotals'))->keyBy('type');

    expect((float) $monthlyTotals['income']['amount'])->toBe(16.0)
        ->and((float) $monthlyTotals['expense']['amount'])->toBe(12.0)
        ->and((float) $response->inertiaProps('totalIncome'))->toBe(16.0)
        ->and((float) $response->inertiaProps('totalExpenses'))->toBe(12.0)
        ->and($response->inertiaProps('recentTransactions'))->toHaveCount(5);
});

test('cash flow includes the first and current months while excluding adjacent years', function () {
    $user = User::factory()->create();

    foreach ([
        ['2025-12-31', 'income', '100.00', 'Before window'],
        ['2026-01-01', 'income', '25.00', 'Window start'],
        ['2026-12-15', 'expense', '10.00', 'Current month'],
        ['2027-01-01', 'expense', '70.00', 'After window'],
    ] as [$date, $type, $amount, $title]) {
        Transaction::create([
            'user_id' => $user->id,
            'title' => $title,
            'type' => $type,
            'amount' => $amount,
            'transaction_date' => $date,
        ]);
    }

    $response = $this->actingAs($user)->get('/dashboard');
    $monthlyTotals = collect($response->inertiaProps('cashFlowMonthlyTotals'));

    expect($monthlyTotals)->toHaveCount(2)
        ->and($monthlyTotals->pluck('month')->all())->toBe(['2026-01', '2026-12'])
        ->and((float) $monthlyTotals->firstWhere('type', 'income')['amount'])->toBe(25.0)
        ->and((float) $monthlyTotals->firstWhere('type', 'expense')['amount'])->toBe(10.0)
        ->and((float) $response->inertiaProps('totalIncome'))->toBe(125.0)
        ->and((float) $response->inertiaProps('totalExpenses'))->toBe(80.0);
});

test('dashboard returns empty cash flow and recent transaction collections for an account without transactions', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/dashboard');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Dashboard')
        ->has('cashFlowMonthlyTotals', 0)
        ->has('recentTransactions', 0)
    );

    expect((float) $response->inertiaProps('totalIncome'))->toBe(0.0)
        ->and((float) $response->inertiaProps('totalExpenses'))->toBe(0.0)
        ->and((float) $response->inertiaProps('currentBalance'))->toBe(0.0)
        ->and((float) $response->inertiaProps('totalSavings'))->toBe(0.0);
});
