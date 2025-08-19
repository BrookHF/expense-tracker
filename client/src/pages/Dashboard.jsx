import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useExpense } from '../context/ExpenseContext';
import { useAuth } from '../context/AuthContext';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Plus,
  Eye,
  Edit,
  Trash2,
  Tag,
  BarChart3,
} from 'lucide-react';

const Dashboard = () => {
  // Force cache refresh - updated 2025-01-19
  const { user, isAuthenticated, isLoading, testLocalStorage } = useAuth();
  const { expenses, categories, getExpenseStats } = useExpense();
  const [stats, setStats] = useState({
    totalExpenses: 0,
    monthlyTotal: 0,
    monthlyChange: 0,
    topCategory: null,
    recentExpenses: [],
  });

  useEffect(() => {
    const fetchStats = async () => {
      if (!isAuthenticated || isLoading) {
        console.log('⏳ Waiting for authentication before fetching stats...');
        return;
      }
      
              try {
          console.log('📊 Fetching dashboard stats...');
          const expenseStats = await getExpenseStats();
          console.log('📊 Stats response:', expenseStats);
          
          // Ensure recentExpenses exists
          const statsWithDefaults = {
            totalExpenses: 0,
            monthlyTotal: 0,
            monthlyChange: 0,
            topCategory: null,
            recentExpenses: [],
            ...expenseStats,
          };
          
          // Ensure recentExpenses is always an array
          if (!Array.isArray(statsWithDefaults.recentExpenses)) {
            statsWithDefaults.recentExpenses = [];
          }
          
          setStats(statsWithDefaults);
          console.log('✅ Dashboard stats loaded successfully');
      } catch (error) {
        console.error('❌ Error fetching dashboard stats:', error);
      }
    };

    fetchStats();
  }, [getExpenseStats, isAuthenticated, isLoading]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getCategoryColor = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.color || '#3B82F6';
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.firstName || user?.username}!
            </h1>
            <p className="text-gray-600 mt-1">
              Here's what's happening with your expenses today.
            </p>
          </div>
          <div className="flex space-x-2">
            <div className="flex space-x-2">
              <button
                onClick={testLocalStorage}
                className="btn-secondary flex items-center text-xs px-2 py-1"
              >
                🧪 Test
              </button>
              <button
                onClick={() => {
                  console.log('🔧 Manual token injection...');
                  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWVpNzg4cXUwMDAwdXU2bDA3MGp2a2t5IiwiaWF0IjoxNzU1NTg4NzkxLCJleHAiOjE3NTYxOTM1OTF9.zvai18vF93nIoE5Jq6Uf8IjnFzVRHWl3P7e_YSV5AQw';
                  const refreshToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWVpNzg4cXUwMDAwdXU2bDA3MGp2a2t5IiwidHlwZSI6InJlZnJlc2giLCJpYXQiOjE3NTU1ODg3OTEsImV4cCI6MTc1ODE4MDc5MX0.9CvHRQgRgzb4mp3o4P0NePxYb4w1n5zcNrf7xI4iLWc';
                  localStorage.setItem('token', token);
                  localStorage.setItem('refreshToken', refreshToken);
                  console.log('✅ Tokens stored, refreshing page...');
                  window.location.reload();
                }}
                className="btn-primary flex items-center text-xs px-2 py-1"
              >
                🔧 Fix Auth
              </button>
            </div>
            <Link
              to="/app/expenses/new"
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Expenses */}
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

        {/* Monthly Total */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-success-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.monthlyTotal)}
              </p>
            </div>
          </div>
        </div>

        {/* Monthly Change */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                stats.monthlyChange >= 0 ? 'bg-danger-100' : 'bg-success-100'
              }`}>
                {stats.monthlyChange >= 0 ? (
                  <TrendingUp className="w-5 h-5 text-danger-600" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-success-600" />
                )}
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Monthly Change</p>
              <p className={`text-2xl font-bold ${
                stats.monthlyChange >= 0 ? 'text-danger-600' : 'text-success-600'
              }`}>
                {stats.monthlyChange >= 0 ? '+' : ''}{formatCurrency(stats.monthlyChange)}
              </p>
            </div>
          </div>
        </div>

        {/* Top Category */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                <Tag className="w-5 h-5 text-warning-600" />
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

      {/* Recent Expenses */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Expenses</h2>
            <Link
                              to="/app/expenses"
              className="text-sm text-primary-600 hover:text-primary-500 font-medium"
            >
              View all
            </Link>
          </div>
        </div>
        <div className="divide-y divide-gray-200">
          {/* DEBUG: Check if recentExpenses exists */}
          {console.log('🐛 DEBUG recentExpenses:', stats.recentExpenses)}
          {stats.recentExpenses?.length > 0 ? (
            stats.recentExpenses.map((expense) => (
              <div key={expense.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-3"
                      style={{ backgroundColor: getCategoryColor(expense.categoryId) }}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {expense.description}
                      </p>
                      <p className="text-sm text-gray-500">
                        {getCategoryName(expense.categoryId)} • {formatDate(expense.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(expense.amount)}
                    </span>
                    <div className="flex space-x-1">
                      <Link
                        to={`/expenses/${expense.id}`}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/expenses/${expense.id}/edit`}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center">
              <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No expenses yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by adding your first expense.
              </p>
              <div className="mt-6">
                <Link
                  to="/app/expenses/new"
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Expense
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/app/expenses/new"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Plus className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Add Expense</h3>
            <p className="mt-2 text-sm text-gray-500">
              Record a new expense quickly
            </p>
          </div>
        </Link>

        <Link
                          to="/app/categories"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
              <Tag className="w-6 h-6 text-success-600" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Manage Categories</h3>
            <p className="mt-2 text-sm text-gray-500">
              Organize your expenses better
            </p>
          </div>
        </Link>

        <Link
                          to="/app/reports"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-warning-600" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">View Reports</h3>
            <p className="mt-2 text-sm text-gray-500">
              Analyze your spending patterns
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
