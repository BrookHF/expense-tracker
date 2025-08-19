import React, { useState, useEffect } from 'react';
import { useExpense } from '../context/ExpenseContext';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Calendar,
  DollarSign,
  Filter,
  Download,
  Eye,
} from 'lucide-react';

const Reports = () => {
  const { expenses, categories, getExpenseStats } = useExpense();
  const [stats, setStats] = useState({
    totalExpenses: 0,
    monthlyTotal: 0,
    monthlyChange: 0,
    topCategory: null,
    categoryBreakdown: [],
    monthlyBreakdown: [],
  });
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const expenseStats = await getExpenseStats({
          period: selectedPeriod,
          year: selectedYear,
          month: selectedPeriod === 'month' ? selectedMonth : undefined,
        });
        setStats(expenseStats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [getExpenseStats, selectedPeriod, selectedYear, selectedMonth]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatPercentage = (value, total) => {
    if (total === 0) return '0%';
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  const getCategoryColor = (categoryId) => {
    if (!categories || !Array.isArray(categories)) return '#3B82F6';
    const category = categories.find(cat => cat.id === categoryId);
    return category?.color || '#3B82F6';
  };

  const getCategoryName = (categoryId) => {
    if (!categories || !Array.isArray(categories)) return 'Unknown';
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || 'Unknown';
  };

  const getMonthName = (month) => {
    return new Date(2024, month - 1).toLocaleDateString('en-US', { month: 'long' });
  };

  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= currentYear - 5; year--) {
      years.push(year);
    }
    return years;
  };

  const generateMonthOptions = () => {
    const months = [];
    for (let month = 1; month <= 12; month++) {
      months.push({
        value: month,
        label: getMonthName(month),
      });
    }
    return months;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">
            Analyze your spending patterns and track your financial goals
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Period
            </label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="block px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          {selectedPeriod === 'month' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="block px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                  {generateYearOptions().map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Month
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="block px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                  {generateMonthOptions().map(month => (
                    <option key={month.value} value={month.value}>{month.label}</option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.totalExpenses)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-success-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Period Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.monthlyTotal)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                stats.monthlyChange >= 0 ? 'bg-danger-100' : 'bg-success-100'
              }`}>
                <TrendingUp className={`w-5 h-5 ${
                  stats.monthlyChange >= 0 ? 'text-danger-600' : 'text-success-600'
                }`} />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Change</p>
              <p className={`text-2xl font-bold ${
                stats.monthlyChange >= 0 ? 'text-danger-600' : 'text-success-600'
              }`}>
                {stats.monthlyChange >= 0 ? '+' : ''}{formatCurrency(stats.monthlyChange)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-warning-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Top Category</p>
              <p className="text-lg font-semibold text-gray-900">
                {stats.topCategory?.name || 'N/A'}
              </p>
              {stats.topCategory && (
                <p className="text-sm text-gray-500">
                  {formatCurrency(stats.topCategory.total)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Spending by Category</h3>
            <Eye className="h-5 w-5 text-gray-400" />
          </div>
          
          {stats.categoryBreakdown && stats.categoryBreakdown.length > 0 ? (
            <div className="space-y-4">
              {stats.categoryBreakdown.map((category) => (
                <div key={category.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: getCategoryColor(category.id) }}
                    />
                    <span className="text-sm font-medium text-gray-900">
                      {getCategoryName(category.id)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">
                      {formatCurrency(category.total)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatPercentage(category.total, stats.totalExpenses)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">No data available for the selected period</p>
            </div>
          )}
        </div>

        {/* Monthly Breakdown */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Monthly Trend</h3>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          
          {stats.monthlyBreakdown && stats.monthlyBreakdown.length > 0 ? (
            <div className="space-y-4">
              {stats.monthlyBreakdown.map((month) => (
                <div key={month.month} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    {getMonthName(month.month)}
                  </span>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">
                      {formatCurrency(month.total)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {month.count} expenses
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">No data available for the selected period</p>
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Insights & Recommendations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-primary-600">1</span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Top Spending Category</h4>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.topCategory ? 
                    `Your highest expense category is ${stats.topCategory.name} with ${formatCurrency(stats.topCategory.total)}. Consider reviewing expenses in this area.` :
                    'Track your expenses to see spending patterns.'
                  }
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-success-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-success-600">2</span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Monthly Comparison</h4>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.monthlyChange >= 0 ? 
                    `Your spending increased by ${formatCurrency(stats.monthlyChange)} compared to last month.` :
                    `Great job! Your spending decreased by ${formatCurrency(Math.abs(stats.monthlyChange))} compared to last month.`
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-warning-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-warning-600">3</span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Budget Tracking</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Set monthly budgets for different categories to better control your spending and achieve your financial goals.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-info-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-info-600">4</span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Regular Review</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Review your expenses weekly to identify patterns and make adjustments to your spending habits.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
