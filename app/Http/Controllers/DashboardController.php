<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\SavingsGoal;
use Illuminate\Support\Facades\Auth;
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

        $cashFlowTransactions = Transaction::where('user_id', $userId)
            ->orderBy('transaction_date')
            ->get(['transaction_date', 'type', 'amount']);

        $recentTransactions = Transaction::where('user_id', $userId)
            ->with('category:id,name')
            ->orderBy('transaction_date', 'desc')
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
            'cashFlowTransactions' => $cashFlowTransactions,
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
