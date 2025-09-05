// app/investments/page.js
'use client';

import { useState, useEffect, useMemo } from 'react';
import { accountsApi } from '../../api/api';
import Select from 'react-select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Brush, BarChart, Bar, Legend } from 'recharts';

// Color palette for account types
const ACCOUNT_TYPE_COLORS = {
  'TFSA': ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'], // Blues
  'RRSP': ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0'], // Greens
  'FHSA': ['#F59E0B', '#FBBF24', '#FCD34D', '#FDE68A'], // Ambers
  'RESP': ['#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE'], // Purples
  'DCPP': ['#EF4444', '#F87171', '#FCA5A5', '#FECACA'], // Reds
  'Non-registered': ['#6B7280', '#9CA3AF', '#D1D5DB', '#E5E7EB'] // Grays
};

const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth() + 1;

// Custom legend for toggling account selection
function AccountLegend({ payload, selectedAccounts, onToggle }) {
  return (
    <div className="flex justify-center w-full">
      <ul className="flex flex-wrap gap-4 mt-2 justify-center">
        {payload.map((entry) => (
          <li
            key={entry.dataKey}
            className={`cursor-pointer flex items-center space-x-2 select-none ${selectedAccounts.has(entry.accountId) ? '' : 'opacity-40'}`}
            onClick={() => onToggle(entry.accountId)}
          >
            <span className="inline-block w-4 h-4 rounded" style={{ backgroundColor: entry.color }}></span>
            <span className="text-sm font-medium">{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Investments() {
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [showAddBalanceModal, setShowAddBalanceModal] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedAccount, setExpandedAccount] = useState(null);

  // Chart filters
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedAccounts, setSelectedAccounts] = useState(new Set());

  // Add Account form data
  const [formData, setFormData] = useState({
    name: '',
    owner: [],
    currentBalance: '',
    type: '',
    dateOpened: ''
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Add Balance form data
  const [balanceFormData, setBalanceFormData] = useState({
    accountId: '',
    balance: 0,
    year: currentYear,
    month: currentMonth,
    recorddate: new Date().toISOString().split('T')[0]
  });
  const [balanceSaving, setBalanceSaving] = useState(false);
  const [balanceSuccess, setBalanceSuccess] = useState(false);
  const [balanceError, setBalanceError] = useState(null);

  const ownerOptions = [
    { value: 'Fin', label: 'Fin' },
    { value: 'Som', label: 'Som' }
  ];

  const accountTypeOptions = [
    { value: 'TFSA', label: 'TFSA' },
    { value: 'RRSP', label: 'RRSP' },
    { value: 'FHSA', label: 'FHSA' },
    { value: 'RESP', label: 'RESP' },
    { value: 'DCPP', label: 'DCPP' },
    { value: 'Non-registered', label: 'Non-registered' }
  ];

  useEffect(() => {
    const handleOpenModal = () => {
      setShowAddAccountModal(true);
    };

    const handleOpenBalanceModal = () => {
      setShowAddBalanceModal(true);
    };

    window.addEventListener('openAddAccountModal', handleOpenModal);
    window.addEventListener('openAddBalanceModal', handleOpenBalanceModal);

    return () => {
      window.removeEventListener('openAddAccountModal', handleOpenModal);
      window.removeEventListener('openAddBalanceModal', handleOpenBalanceModal);
    };
  }, []);

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        setLoading(true);
        setError(null);
        const accountsData = await accountsApi.getAll();
        setAccounts(accountsData || []);
      } catch (err) {
        console.error('Failed to load accounts:', err);
        setError('Failed to load accounts from server');
        setAccounts([]);
      } finally {
        setLoading(false);
      }
    };

    loadAccounts();
  }, []);

  useEffect(() => {
    const handleOpenModal = () => {
      setShowAddAccountModal(true);
    };

    window.addEventListener('openAddAccountModal', handleOpenModal);

    return () => {
      window.removeEventListener('openAddAccountModal', handleOpenModal);
    };
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, multiple, options } = e.target;
    if (name === 'owner' && multiple) {
      // This block is now unused with react-select
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle react-select owner change
  const handleOwnerChange = (selectedOptions) => {
    setFormData(prev => ({
      ...prev,
      owner: selectedOptions ? selectedOptions.map(opt => opt.value) : []
    }));
  };

  // Handle react-select account type change
  const handleAccountTypeChange = (selectedOption) => {
    setFormData(prev => ({
      ...prev,
      type: selectedOption ? selectedOption.value : ''
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const accountData = {
        name: formData.name,
        owner: formData.owner,
        currentBalance: parseFloat(formData.currentBalance),
        type: formData.type,
        dateOpened: formData.dateOpened
      };

      const result = await accountsApi.create(accountData);
      console.log('Account created successfully:', result);

      setSuccess(true);
      setFormData({
        name: '',
        owner: [],
        currentBalance: '',
        type: '',
        dateOpened: ''
      });

      // Reload accounts
      const accountsData = await accountsApi.getAll();
      setAccounts(accountsData || []);

      setTimeout(() => {
        setShowAddAccountModal(false);
        setSuccess(false);
      }, 1500);

    } catch (err) {
      console.error('Failed to create account:', err);
      setError(err.message || 'Failed to create account');
    } finally {
      setSaving(false);
    }
  };

  // Handle modal close
  const handleCloseModal = () => {
    if (!saving) {
      setShowAddAccountModal(false);
      setFormData({
        name: '',
        owner: [],
        currentBalance: '',
        type: '',
        dateOpened: ''
      });
      setError(null);
      setSuccess(false);
    }
  };

  const reactSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      borderColor: state.isFocused ? '#2563eb' : '#d1d5db',
      boxShadow: state.isFocused ? '0 0 0 1.5px #2563eb' : undefined,
      borderRadius: '0.375rem',
      minHeight: '2.5rem',
      padding: '0',
      backgroundColor: state.isDisabled ? '#f3f4f6' : '#fff',
      '&:hover': {
        borderColor: '#2563eb',
      },
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: '0 0.5rem',
    }),
    input: (provided) => ({
      ...provided,
      margin: 0,
      padding: 0,
    }),
    placeholder: (provided) => ({
      ...provided,
      color: '#6b7280',
      fontSize: '1rem',
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: '#e0e7ef',
      borderRadius: '0.25rem',
      padding: '0 2px',
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: '#2563eb',
      fontWeight: 500,
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: '#2563eb',
      ':hover': {
        backgroundColor: '#dbeafe',
        color: '#1d4ed8',
      },
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#111827',
      fontSize: '1rem',
    }),
    menu: (provided) => ({
      ...provided,
      borderRadius: '0.375rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      zIndex: 20,
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? '#2563eb'
        : state.isFocused
          ? '#dbeafe'
          : '#fff',
      color: state.isSelected ? '#fff' : '#111827',
      fontWeight: state.isSelected ? 600 : 400,
      cursor: 'pointer',
    }),
  };

  // Get current balance (most recent balance)
  const getCurrentBalance = (account) => {
    if (!account.balances || account.balances.length === 0) {
      return account.currentBalance || 0;
    }
    // Sort by date and get the most recent (use recorddate field)
    const sortedBalances = [...account.balances].sort((a, b) => new Date(b.recorddate) - new Date(a.recorddate));
    return sortedBalances[0].balance;
  };

  // Prepare chart data for account balances (last 12 months)
  const prepareBalanceChartData = (account) => {
    if (!account.balances || account.balances.length === 0) {
      return [];
    }

    // Sort balances by date (use recorddate field)
    const sortedBalances = [...account.balances].sort((a, b) => new Date(a.recorddate) - new Date(b.recorddate));

    // Get last 12 months of data
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);

    const recentBalances = sortedBalances.filter(balance =>
      new Date(balance.recorddate) >= twelveMonthsAgo
    );

    return recentBalances.map(balance => ({
      date: new Date(balance.recorddate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      balance: Number(balance.balance)
    }));
  };

  // Handle tile expansion
  const handleTileClick = (account) => {
    setExpandedAccount(expandedAccount?.id === account.id ? null : account);
  };

  // Handle full screen close
  const handleCloseFullScreen = () => {
    setExpandedAccount(null);
  };

  // Get unique owners and types for filters
  const uniqueOwners = [...new Set(accounts.flatMap(account =>
    Array.isArray(account.owner) ? account.owner : [account.owner]
  ))].sort();
  const uniqueTypes = [...new Set(accounts.map(account => account.type))].sort();

  // Filter accounts based on filters
  const filteredAccounts = accounts.filter(account => {
    // Owner filter
    if (ownerFilter !== 'all') {
      const accountOwners = Array.isArray(account.owner) ? account.owner : [account.owner];
      if (!accountOwners.includes(ownerFilter)) return false;
    }

    // Type filter
    if (typeFilter !== 'all' && account.type !== typeFilter) return false;

    return true;
  });

  // Only auto-select accounts when owner/type filters change or accounts are loaded
  useEffect(() => {
    setSelectedAccounts(new Set(
      accounts
        .filter(account => {
          // Owner filter
          if (ownerFilter !== 'all') {
            const accountOwners = Array.isArray(account.owner) ? account.owner : [account.owner];
            if (!accountOwners.includes(ownerFilter)) return false;
          }
          // Type filter
          if (typeFilter !== 'all' && account.type !== typeFilter) return false;
          return true;
        })
        .map(account => account.id)
    ));
  }, [accounts, ownerFilter, typeFilter]);

  // Assign colors to accounts based on type
  const getAccountColor = (account, index) => {
    const typeColors = ACCOUNT_TYPE_COLORS[account.type] || ACCOUNT_TYPE_COLORS['Non-registered'];
    return typeColors[index % typeColors.length];
  };

  // Prepare stacked bar chart data
  const prepareStackedChartData = () => {
    const chartAccounts = filteredAccounts.filter(account => selectedAccounts.has(account.id));

    if (chartAccounts.length === 0) return [];

    // Get all unique months from all accounts
    const allMonths = new Set();
    chartAccounts.forEach(account => {
      if (account.balances) {
        account.balances.forEach(balance => {
          const monthKey = `${balance.year}-${String(balance.month).padStart(2, '0')}`;
          allMonths.add(monthKey);
        });
      }
    });

    // Sort months
    const sortedMonths = Array.from(allMonths).sort();

    // Get last 12 months
    const last12Months = sortedMonths.slice(-12);

    // Build chart data
    return last12Months.map(monthKey => {
      const [year, month] = monthKey.split('-').map(Number);
      const dataPoint = {
        month: new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })
      };

      chartAccounts.forEach(account => {
        // Find balance for this month
        const monthBalance = account.balances?.find(balance => {
          // Use balance.year and balance.month directly
          const balanceMonthKey = `${balance.year}-${String(balance.month).padStart(2, '0')}`;
          return balanceMonthKey === monthKey;
        });

        dataPoint[account.name] = monthBalance ? Number(monthBalance.balance) : 0;
      });

      return dataPoint;
    });
  };

  const chartData = useMemo(() => prepareStackedChartData(), [filteredAccounts, selectedAccounts]);

  // Handle account selection toggle
  const toggleAccountSelection = (accountId) => {
    const newSelected = new Set(selectedAccounts);
    if (newSelected.has(accountId)) {
      newSelected.delete(accountId);
    } else {
      newSelected.add(accountId);
    }
    setSelectedAccounts(newSelected);
  };

  // Handle balance form input changes
  const handleBalanceInputChange = (e) => {
    const { name, value } = e.target;
    setBalanceFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle balance form submission
  const handleBalanceSubmit = async (e) => {
    e.preventDefault();
    setBalanceSaving(true);
    setBalanceError(null);

    try {
      const balanceData = {
        balance: parseFloat(balanceFormData.balance),
        recorddate: balanceFormData.recorddate,
        year: balanceFormData.year,
        month: balanceFormData.month
      };

      const result = await accountsApi.addBalance(balanceFormData.accountId, balanceData);
      console.log('Balance added successfully:', result);

      setBalanceSuccess(true);
      setBalanceFormData({
        accountId: '',
        balance: 0,
        year: currentYear,
        month: currentMonth,
        recorddate: new Date().toISOString().split('T')[0]
      });

      // Reload accounts
      const accountsData = await accountsApi.getAll();
      setAccounts(accountsData || []);

      setTimeout(() => {
        setShowAddBalanceModal(false);
        setBalanceSuccess(false);
      }, 1500);

    } catch (err) {
      console.error('Failed to add balance:', err);
      setBalanceError(err.message || 'Failed to add balance');
    } finally {
      setBalanceSaving(false);
    }
  };

  // Handle balance modal close
  const handleCloseBalanceModal = () => {
    if (!balanceSaving) {
      setShowAddBalanceModal(false);
      setBalanceFormData({
        accountId: '',
        balance: '',
        year: currentYear,
        month: currentMonth,
        recorddate: new Date().toISOString().split('T')[0]
      });
      setBalanceError(null);
      setBalanceSuccess(false);
    }
  };

  // Open balance modal with pre-selected account
  const openBalanceModalForAccount = (accountId) => {
    setBalanceFormData(prev => ({
      ...prev,
      accountId: accountId
    }));
    setShowAddBalanceModal(true);
  };

  // Get selected account for balance form
  const selectedBalanceAccount = accounts.find(acc => acc.id === balanceFormData.accountId);

  // Generate year options (current year - 2 to current year + 5)
  const yearOptions = Array.from({ length: 8 }, (_, i) => currentYear - 2 + i);

  // Generate month options
  const monthOptions = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  if (loading) {
    return (
      <div className="py-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading investment accounts...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Investment Portfolio</h1>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
            <div className="text-red-800 text-sm">⚠ {error}</div>
          </div>
        )}

        {/* Chart Section */}
        {accounts.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-semibold mb-4">Portfolio Balance History</h2>

            {/* Chart Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
              {/* Owner Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Owner</label>
                <select
                  className="w-full border border-gray-300 rounded-md p-2"
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value)}
                >
                  <option value="all">All Owners</option>
                  {uniqueOwners.map(owner => (
                    <option key={owner} value={owner}>{owner}</option>
                  ))}
                </select>
              </div>

              {/* Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Account Type</label>
                <select
                  className="w-full border border-gray-300 rounded-md p-2"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">All Types</option>
                  {uniqueTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Stacked Bar Chart */}
            {chartData.length > 0 && selectedAccounts.size > 0 ? (
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis
                      tickFormatter={(value) => `$${value.toLocaleString()}`}
                    />
                    <Tooltip
                      formatter={(value, name) => [`$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, name]}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Legend
                      content={
                        (props) => {
                          const legendPayload = props.payload.map((entry) => {
                            const account = filteredAccounts.find(a => a.name === entry.value);
                            return {
                              ...entry,
                              accountId: account ? account.id : null,
                            };
                          });
                          return (
                            <AccountLegend
                              payload={legendPayload}
                              selectedAccounts={selectedAccounts}
                              onToggle={toggleAccountSelection}
                            />
                          );
                        }
                      }
                    />
                    {filteredAccounts.map((account, index) => (
                      <Bar
                        key={account.id}
                        dataKey={account.name}
                        stackId="portfolio"
                        fill={getAccountColor(account, index)}
                        hide={!selectedAccounts.has(account.id)}
                      />
                    ))}
                    <Brush
                      dataKey="month"
                      height={30}
                      stroke="#2563eb"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-96 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>No accounts selected for chart</p>
                  <p className="text-sm mt-2">Select accounts above to view portfolio balance history</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Account Tiles Grid */}
        {accounts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-6">
            {accounts.map((account) => (
              <div
                key={account.id}
                onClick={() => handleTileClick(account)}
                className="bg-white p-2 md:p-3 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer border border-gray-200 hover:border-blue-300 flex flex-col items-center justify-center text-center max-w-[12rem] w-full mx-auto"
              >
                {/* Account Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 truncate w-full">
                  {account.name}
                </h3>

                {/* Current Balance */}
                <div className="text-2xl font-bold text-green-600 mb-3 w-full">
                  ${getCurrentBalance(account).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </div>

                {/* Owner and Type */}
                <div className="space-y-1 w-full">
                  <div className="text-sm text-gray-600 w-full">
                    <span className="font-medium">Owner:</span> {Array.isArray(account.owner) ? account.owner.join(', ') : account.owner}
                  </div>
                  <div className="text-sm text-gray-600 w-full">
                    <span className="font-medium">Type:</span> {account.type}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-600">No investment accounts found.</p>
            <p className="text-sm text-gray-500 mt-2">Use the "Add Account" button above to add investment accounts.</p>
          </div>
        )}
      </div>

      {/* Full Screen Account View */}
      {expandedAccount && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex justify-between items-center gap-4">
              <div className="flex items-center gap-6 min-w-0">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 truncate mr-4">
                  {expandedAccount.name}
                </h1>
                <div className="text-2xl md:text-3xl font-bold text-green-600 whitespace-nowrap">
                  ${getCurrentBalance(expandedAccount).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => openBalanceModalForAccount(expandedAccount.id)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors text-sm"
                >
                  Add Balance
                </button>
                <button
                  onClick={handleCloseFullScreen}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold ml-4 flex-shrink-0"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
            </div>
          </div>

          {/* Subheading Section */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0 w-full">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-500">Owner:</span>
                <div className="text-lg text-gray-900 truncate">
                  {Array.isArray(expandedAccount.owner) ? expandedAccount.owner.join(', ') : expandedAccount.owner}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-500">Account Type:</span>
                <div className="text-lg text-gray-900 truncate">{expandedAccount.type}</div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-500">Date Opened:</span>
                <div className="text-lg text-gray-900 truncate">
                  {new Date(expandedAccount.dateOpened).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Chart Section */}
          <div className="p-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Balance History (Last 12 Months)</h2>
              {prepareBalanceChartData(expandedAccount).length > 0 ? (
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={prepareBalanceChartData(expandedAccount)}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis
                        tickFormatter={(value) => `$${value.toLocaleString()}`}
                        domain={["auto", "auto"]}
                      />
                      <Tooltip
                        formatter={(value) => [`$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Balance']}
                      />
                      <Line
                        type="monotone"
                        dataKey="balance"
                        stroke="#2563eb"
                        strokeWidth={3}
                        dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
                      />
                      <Brush
                        dataKey="date"
                        height={30}
                        stroke="#2563eb"
                        startIndex={Math.max(0, prepareBalanceChartData(expandedAccount).length - 12)}
                        endIndex={prepareBalanceChartData(expandedAccount).length - 1}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-96 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <p>No balance history available</p>
                    <p className="text-sm mt-2">Balance data will appear here once historical records are added</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Account Modal */}
      {showAddAccountModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold mb-4">Add Investment Account</h2>

            {success && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-4">
                <p className="text-green-800 text-sm">✓ Account created successfully!</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Account Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="e.g., TD TFSA, RBC RRSP"
                  required
                  disabled={saving}
                />
              </div>

              {/* Owner */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Owner *
                </label>
                <Select
                  isMulti
                  name="owner"
                  options={ownerOptions}
                  value={ownerOptions.filter(opt => formData.owner.includes(opt.value))}
                  onChange={handleOwnerChange}
                  isDisabled={saving}
                  placeholder="Select owner(s)"
                  styles={reactSelectStyles}
                />
              </div>

              {/* Current Balance */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Balance ($) *
                </label>
                <input
                  type="number"
                  name="currentBalance"
                  value={formData.currentBalance}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                  disabled={saving}
                />
              </div>

              {/* Account Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Type *
                </label>
                <Select
                  name="type"
                  options={accountTypeOptions}
                  value={accountTypeOptions.find(opt => opt.value === formData.type) || null}
                  onChange={handleAccountTypeChange}
                  isDisabled={saving}
                  placeholder="Select account type"
                  styles={reactSelectStyles}
                  required
                />
              </div>

              {/* Date Opened */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Opened *
                </label>
                <input
                  type="date"
                  name="dateOpened"
                  value={formData.dateOpened}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  required
                  disabled={saving}
                />
              </div>

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              {/* Form Buttons */}
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Balance Modal */}
      {showAddBalanceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex flex-col gap-2 mb-4">
              <h2 className="text-xl font-semibold">Add Balance Record</h2>
              {/* Account Details in Header, horizontal */}
              {selectedBalanceAccount && (
                <div className="flex flex-row gap-4 bg-gray-50 rounded p-2 text-xs text-gray-600 w-full justify-between">
                  <div><span className="font-medium">Owner:</span> {Array.isArray(selectedBalanceAccount.owner) ? selectedBalanceAccount.owner.join(', ') : selectedBalanceAccount.owner}</div>
                  <div><span className="font-medium">Type:</span> {selectedBalanceAccount.type}</div>
                  <div><span className="font-medium">Created:</span> {new Date(selectedBalanceAccount.dateOpened).toLocaleDateString()}</div>
                </div>
              )}
            </div>

            {balanceSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-4">
                <p className="text-green-800 text-sm">✓ Balance added successfully!</p>
              </div>
            )}

            <form onSubmit={handleBalanceSubmit} className="space-y-4">
              {/* Account Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account *
                </label>
                <select
                  name="accountId"
                  value={balanceFormData.accountId}
                  onChange={handleBalanceInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  required
                  disabled={balanceSaving}
                >
                  <option value="">Select an account</option>
                  {accounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
                {/* Remove details box from here */}
              </div>

              {/* Balance Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Balance Amount ($) *
                </label>
                <input
                  type="number"
                  name="balance"
                  value={balanceFormData.balance}
                  onChange={handleBalanceInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                  disabled={balanceSaving}
                />
              </div>

              {/* Year and Month */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year *
                  </label>
                  <select
                    name="year"
                    value={balanceFormData.year}
                    onChange={handleBalanceInputChange}
                    className="w-full border border-gray-300 rounded-md p-2"
                    required
                    disabled={balanceSaving}
                  >
                    {yearOptions.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Month *
                  </label>
                  <select
                    name="month"
                    value={balanceFormData.month}
                    onChange={handleBalanceInputChange}
                    className="w-full border border-gray-300 rounded-md p-2"
                    required
                    disabled={balanceSaving}
                  >
                    {monthOptions.map(month => (
                      <option key={month.value} value={month.value}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Entry Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Entry Date *
                </label>
                <input
                  type="date"
                  name="recorddate"
                  value={balanceFormData.recorddate}
                  onChange={handleBalanceInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  required
                  disabled={balanceSaving}
                />
              </div>

              {/* Error Display */}
              {balanceError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-800 text-sm">{balanceError}</p>
                </div>
              )}

              {/* Form Buttons */}
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseBalanceModal}
                  disabled={balanceSaving}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={balanceSaving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {balanceSaving ? 'Saving...' : 'Add Balance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}