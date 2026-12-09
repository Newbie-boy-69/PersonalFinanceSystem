<?php

namespace App\Http\Controllers;

use App\Models\SavingsGoal;
use App\Models\Transaction;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $userId = Auth::id();

        $totalIncome = Transaction::where('user_id', $userId)
            ->where('type', 'income')
            ->sum('amount');

        $totalExpenses = Transaction::where('user_id', $userId)
            ->where('type', 'expense')
            ->sum('amount');

        $currentBalance = $totalIncome - $totalExpenses;

        $totalSavings = SavingsGoal::where('user_id', $userId)
            ->sum('current_amount');

        // Include the current calendar month and the eleven preceding months.
        $currentMonth = CarbonImmutable::instance(now())->startOfMonth();
        $rangeStart = $currentMonth->subMonths(11);
        $rangeEnd = $currentMonth->addMonth();
        $monthExpression = match (DB::connection()->getDriverName()) {
            'mysql' => "DATE_FORMAT(transaction_date, '%Y-%m')",
            'sqlite' => "strftime('%Y-%m', transaction_date)",
            'pgsql' => "to_char(transaction_date, 'YYYY-MM')",
            'sqlsrv' => "CONVERT(char(7), transaction_date, 120)",
            default => throw new \RuntimeException('Unsupported database driver for dashboard cash flow.'),
        };

        $cashFlowMonthlyTotals = Transaction::query()
            ->where('user_id', $userId)
            ->whereIn('type', ['income', 'expense'])
            ->where('transaction_date', '>=', $rangeStart->toDateString())
            ->where('transaction_date', '<', $rangeEnd->toDateString())
            ->selectRaw("{$monthExpression} as month, type, SUM(amount) as amount")
            ->groupByRaw("{$monthExpression}, type")
            ->orderBy('month')
            ->orderBy('type')
            ->get();

        $recentTransactions = Transaction::where('user_id', $userId)
            ->with(['category' => fn ($query) => $query
                ->where('user_id', $userId)
                ->select(['id', 'name'])])
            ->orderBy('transaction_date', 'desc')
            ->orderBy('id', 'desc')
            ->limit(5)
            ->get(['id', 'title', 'type', 'amount', 'transaction_date', 'category_id'])
            ->map(fn (Transaction $transaction) => [
                'id' => $transaction->id,
                'title' => $transaction->title,
                'category' => $transaction->category?->name ?? 'Uncategorized',
                'type' => $transaction->type,
                'amount' => $transaction->amount,
                'transaction_date' => $transaction->transaction_date,
            ])
            ->values();

        return Inertia::render('Dashboard', [
            'totalIncome' => $totalIncome,
            'totalExpenses' => $totalExpenses,
            'currentBalance' => $currentBalance,
            'totalSavings' => $totalSavings,
            'cashFlowMonthlyTotals' => $cashFlowMonthlyTotals,
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
