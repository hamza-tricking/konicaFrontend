'use client';

import React, { useState, useEffect } from 'react';

interface FinancialStats {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  pendingPayments: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  yearlyRevenue: number;
}

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string;
  category: string;
  status: 'completed' | 'pending';
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  approvedBy?: string;
}

const FinancialManagement: React.FC = () => {
  const [stats, setStats] = useState<FinancialStats>({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    pendingPayments: 0,
    monthlyRevenue: 0,
    monthlyExpenses: 0,
    yearlyRevenue: 0
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [reservationsData, setReservationsData] = useState<any[]>([]);

  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    category: 'general',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = [
    { value: 'general', label: 'عام' },
    { value: 'salary', label: 'رواتب' },
    { value: 'equipment', label: 'معدات' },
    { value: 'marketing', label: 'تسويق' },
    { value: 'utilities', label: 'خدمات' },
    { value: 'transport', label: 'مواصلات' },
    { value: 'other', label: 'أخرى' }
  ];

  useEffect(() => {
    loadFinancialData();
  }, []);

  useEffect(() => {
    computeStatsForDate(reservationsData, selectedDate, viewMode);
  }, [selectedDate, viewMode, reservationsData]);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      const reservationsRes = await fetch('https://dmtart.pro/konica/api/reservations');
      if (reservationsRes.ok) {
        const reservations = await reservationsRes.json();
        setReservationsData(reservations);

        const totalRevenue = reservations.reduce((sum: number, res: any) => {
          return sum + (res.invoice?.paidAmount || 0);
        }, 0);

        const pendingPayments = reservations
          .filter((res: any) => res.status !== 'completed' && (!res.invoice || res.invoice.paidAmount < res.invoice.totalPrice))
          .reduce((sum: number, res: any) => {
            const remainingAmount = res.invoice?.remainingAmount || (res.invoice?.totalPrice - res.invoice?.paidAmount) || 0;
            return sum + remainingAmount;
          }, 0);

        const reservationTransactions: Transaction[] = reservations.map((res: any) => ({
          id: res._id,
          type: 'income' as const,
          description: `حجز ${res.packs ? res.packs.map((p: any) => p?.name).filter(Boolean).join(', ') : res.pack?.name || res.typePhotographie?.name} - ${res.customerName}`,
          amount: res.invoice?.paidAmount || 0,
          date: res.date,
          category: 'reservations',
          status: (res.status === 'completed' || (res.invoice && res.invoice.paidAmount >= res.invoice.totalPrice)) ? 'completed' : 'pending'
        }));

        setTransactions(reservationTransactions);
        setExpenses([]);

        const totalExpenses = 0;
        const monthlyExpenses = 0;

        setStats(prev => ({
          ...prev,
          totalRevenue,
          pendingPayments,
          totalExpenses,
          monthlyExpenses,
          netProfit: totalRevenue - totalExpenses
        }));

        computeStatsForDate(reservations, selectedDate, viewMode);
      }
    } catch (error) {
      console.error('Error loading financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const computeStatsForDate = (reservations: any[], date: Date, mode: 'monthly' | 'yearly') => {
    const targetMonth = date.getMonth();
    const targetYear = date.getFullYear();

    if (mode === 'monthly') {
      const monthRevenue = reservations
        .filter((res: any) => {
          const resDate = new Date(res.date);
          return resDate.getMonth() === targetMonth && resDate.getFullYear() === targetYear;
        })
        .reduce((sum: number, res: any) => {
          return sum + (res.invoice?.paidAmount || 0);
        }, 0);

      const monthTotal = reservations
        .filter((res: any) => {
          const resDate = new Date(res.date);
          return resDate.getMonth() === targetMonth && resDate.getFullYear() === targetYear;
        })
        .reduce((sum: number, res: any) => {
          const total = res.invoice?.totalPrice || (res.invoice?.packPrice || 0) + (res.invoice?.additionalCharges || 0) - (res.invoice?.discount || 0);
          return sum + total;
        }, 0);

      setStats(prev => ({ ...prev, monthlyRevenue: monthRevenue, yearlyRevenue: monthTotal }));
    } else {
      const yearRevenue = reservations
        .filter((res: any) => {
          const resDate = new Date(res.date);
          return resDate.getFullYear() === targetYear;
        })
        .reduce((sum: number, res: any) => {
          return sum + (res.invoice?.paidAmount || 0);
        }, 0);

      const yearTotal = reservations
        .filter((res: any) => {
          const resDate = new Date(res.date);
          return resDate.getFullYear() === targetYear;
        })
        .reduce((sum: number, res: any) => {
          const total = res.invoice?.totalPrice || (res.invoice?.packPrice || 0) + (res.invoice?.additionalCharges || 0) - (res.invoice?.discount || 0);
          return sum + total;
        }, 0);

      setStats(prev => ({ ...prev, monthlyRevenue: yearRevenue, yearlyRevenue: yearTotal }));
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const newExpense: Expense = {
        id: Date.now().toString(),
        description: expenseForm.description,
        amount: parseFloat(expenseForm.amount),
        date: expenseForm.date,
        category: expenseForm.category,
        approvedBy: 'admin'
      };

      setExpenses(prev => [...prev, newExpense]);
      
      // Update stats
      const newTotalExpenses = stats.totalExpenses + newExpense.amount;
      setStats(prev => ({
        ...prev,
        totalExpenses: newTotalExpenses,
        netProfit: prev.totalRevenue - newTotalExpenses
      }));

      // Reset form
      setExpenseForm({
        description: '',
        amount: '',
        category: 'general',
        date: new Date().toISOString().split('T')[0]
      });
      setShowExpenseForm(false);

    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-DZ', {
      style: 'currency',
      currency: 'DZD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Financial Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-2xl font-bold">+0%</span>
          </div>
          <h3 className="text-lg font-semibold mb-1">إجمالي الإيرادات</h3>
          <p className="text-3xl font-bold">{formatCurrency(stats.totalRevenue)}</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
            <span className="text-2xl font-bold">+0%</span>
          </div>
          <h3 className="text-lg font-semibold mb-1">إجمالي المصروفات</h3>
          <p className="text-3xl font-bold">{formatCurrency(stats.totalExpenses)}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <span className="text-2xl font-bold">+0%</span>
          </div>
          <h3 className="text-lg font-semibold mb-1">صافي الربح</h3>
          <p className={`text-3xl font-bold ${stats.netProfit >= 0 ? 'text-white' : 'text-red-200'}`}>
            {formatCurrency(Math.abs(stats.netProfit))}
          </p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <span className="text-2xl font-bold">{transactions.filter(t => t.status === 'pending').length}</span>
          </div>
          <h3 className="text-lg font-semibold mb-1">المدفوعات المعلقة</h3>
          <p className="text-3xl font-bold">{formatCurrency(stats.pendingPayments)}</p>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-teal-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold mb-1">الإجمالي المتوقع</h3>
          <p className="text-2xl font-bold">{formatCurrency(stats.totalRevenue + stats.pendingPayments)}</p>
          <p className="text-sm text-white/80 mt-1">(إيرادات + مدفوعات معلقة)</p>
        </div>
      </div>

      {/* Monthly / Yearly Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
          {/* View mode toggle + Date navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <div className="flex gap-2 bg-white/10 rounded-lg p-1">
              <button
                onClick={() => setViewMode('monthly')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'monthly'
                    ? 'bg-blue-500 text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                شهري
              </button>
              <button
                onClick={() => setViewMode('yearly')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'yearly'
                    ? 'bg-blue-500 text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                سنوي
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  if (viewMode === 'monthly') {
                    d.setMonth(d.getMonth() - 1);
                  } else {
                    d.setFullYear(d.getFullYear() - 1);
                  }
                  setSelectedDate(d);
                }}
                className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-white font-bold text-base min-w-[140px] text-center">
                {viewMode === 'monthly'
                  ? selectedDate.toLocaleDateString('ar-DZ', { month: 'long', year: 'numeric' })
                  : selectedDate.getFullYear().toString()
                }
              </span>
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  if (viewMode === 'monthly') {
                    d.setMonth(d.getMonth() + 1);
                  } else {
                    d.setFullYear(d.getFullYear() + 1);
                  }
                  setSelectedDate(d);
                }}
                className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-white/70">
                {viewMode === 'monthly' ? 'إيرادات الشهر' : 'إيرادات السنة'}
              </span>
              <span className="text-green-400 font-semibold">
                {formatCurrency(stats.monthlyRevenue)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/70">
                إجمالي قيمة الحجوزات
              </span>
              <span className="text-blue-400 font-semibold">
                {formatCurrency(stats.yearlyRevenue)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/70">مصروفات</span>
              <span className="text-red-400 font-semibold">{formatCurrency(stats.monthlyExpenses)}</span>
            </div>
            <div className="border-t border-white/20 pt-4">
              <div className="flex justify-between items-center">
                <span className="text-white font-semibold">صافي</span>
                <span className={`font-bold text-lg ${(stats.monthlyRevenue - stats.monthlyExpenses) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {formatCurrency(Math.abs(stats.monthlyRevenue - stats.monthlyExpenses))}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white">إضافة مصروفات</h3>
            <button
              onClick={() => setShowExpenseForm(!showExpenseForm)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              + إضافة مصروف
            </button>
          </div>

          {showExpenseForm && (
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-white/70 text-sm mb-2">الوصف</label>
                <input
                  type="text"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50"
                  placeholder="وصف المصروف"
                  required
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">المبلغ</label>
                <input
                  type="number"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50"
                  placeholder="0"
                  required
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">الفئة</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value} className="bg-gray-800">
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">التاريخ</label>
                <input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors"
                >
                  حفظ
                </button>
                <button
                  type="button"
                  onClick={() => setShowExpenseForm(false)}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-lg transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">المعاملات الأخيرة</h3>
        <div className="overflow-x-auto">
          <table className="w-full ">
            <thead>
              <tr className="border-b  border-white/20  border-2  border-white/10 ">
                <th className="text-right text-white/70 p-3  border-2  border-white/10 ">التاريخ</th>
                <th className="text-right text-white/70 p-3  border-2  border-white/10 ">الوصف</th>
                <th className="text-right text-white/70 p-3  border-2  border-white/10 ">الفئة</th>
                <th className="text-right text-white/70 p-3  border-2  border-white/10 ">المبلغ</th>
                <th className="text-right text-white/70 p-3  border-2  border-white/10 ">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 10).map((transaction) => (
                <tr key={transaction.id} className="border-2 border-white/10">
                  <td className="text-white/80 p-3 border-2  border-white/10 ">{transaction.date}</td>
                  <td className="text-white/80 p-3  border-2  border-white/10   ">{transaction.description}</td>
                  <td className="text-white/80 p-3  border-2  border-white/10   ">{transaction.category}</td>
                  <td className={`p-3  border-2  border-white/10    font-semibold ${transaction.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </td>
                  <td className="p-3  border-2  border-white/10   ">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      transaction.status === 'completed' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {transaction.status === 'completed' ? 'مكتمل' : 'معلق'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expenses List */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">قائمة المصروفات</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-right text-white/70 pb-3">التاريخ</th>
                <th className="text-right text-white/70 pb-3">الوصف</th>
                <th className="text-right text-white/70 pb-3">الفئة</th>
                <th className="text-right text-white/70 pb-3">المبلغ</th>
                <th className="text-right text-white/70 pb-3">الموافق عليه</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b border-white/10">
                  <td className="text-white/80 py-3">{expense.date}</td>
                  <td className="text-white/80 py-3">{expense.description}</td>
                  <td className="text-white/80 py-3">{categories.find(c => c.value === expense.category)?.label}</td>
                  <td className="text-red-400 py-3 font-semibold">-{formatCurrency(expense.amount)}</td>
                  <td className="text-white/80 py-3">{expense.approvedBy || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinancialManagement;
