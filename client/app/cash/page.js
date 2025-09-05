'use client';

import { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaSave, FaTimes, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';

export default function Cash() {
  // Dummy data for cash transactions
  const dummyData = [
    {
      id: "CT001",
      date: "2024-01-15",
      item: "Coffee purchase",
      amount: 4.50,
      type: "out"
    },
    {
      id: "CT002", 
      date: "2024-01-14",
      item: "ATM withdrawal",
      amount: 100.00,
      type: "out"
    },
    {
      id: "CT003",
      date: "2024-01-12",
      item: "Salary cash bonus",
      amount: 200.00,
      type: "in"
    },
    {
      id: "CT004",
      date: "2024-01-10",
      item: "Grocery store purchase",
      amount: 25.75,
      type: "out"
    },
    {
      id: "CT005",
      date: "2024-01-08",
      item: "Found money",
      amount: 10.00,
      type: "in"
    }
  ];

  const [transactions, setTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Add transaction form data
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    item: '',
    amount: '',
    type: 'out'
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Load dummy data on component mount
  useEffect(() => {
    setTransactions(dummyData);
  }, []);

  // Listen for add transaction modal trigger from navbar
  useEffect(() => {
    const handleOpenModal = () => {
      setShowAddModal(true);
    };

    window.addEventListener('openAddCashTransactionModal', handleOpenModal);
    return () => {
      window.removeEventListener('openAddCashTransactionModal', handleOpenModal);
    };
  }, []);

  // Calculate balance
  const calculateBalance = () => {
    return transactions.reduce((balance, transaction) => {
      if (transaction.type === 'in') {
        return balance + transaction.amount;
      } else {
        return balance - transaction.amount;
      }
    }, 0);
  };

  // Handle sorting
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (columnName) => {
    if (sortConfig.key !== columnName) return <FaSort className="inline ml-1" />;
    return sortConfig.direction === 'asc' ? <FaSortUp className="inline ml-1" /> : <FaSortDown className="inline ml-1" />;
  };

  // Sort and paginate data
  const sortedTransactions = [...transactions].sort((a, b) => {
    if (sortConfig.key === 'yearMonth') {
      // Custom sort for year-month column
      const aYearMonth = new Date(a.date).toISOString().slice(0, 7);
      const bYearMonth = new Date(b.date).toISOString().slice(0, 7);
      if (aYearMonth < bYearMonth) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aYearMonth > bYearMonth) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    } else {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    }
  });

  const indexOfLastTransaction = currentPage * pageSize;
  const indexOfFirstTransaction = indexOfLastTransaction - pageSize;
  const currentTransactions = sortedTransactions.slice(indexOfFirstTransaction, indexOfLastTransaction);
  const totalPages = Math.ceil(transactions.length / pageSize);

  // Format date as YYYY-MM for year-month display
  const formatYearMonth = (date) => {
    return new Date(date).toISOString().slice(0, 7);
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || 0 : value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      // Validate required fields
      if (!formData.item || !formData.amount) {
        throw new Error('Please fill in all required fields');
      }

      const newTransaction = {
        id: `CT${Date.now()}`,
        date: formData.date,
        item: formData.item,
        amount: parseFloat(formData.amount),
        type: formData.type
      };

      setTransactions([...transactions, newTransaction]);
      setSuccess(true);

      // Reset form
      setFormData({
        date: new Date().toISOString().split('T')[0],
        item: '',
        amount: '',
        type: 'out'
      });

      setTimeout(() => {
        setShowAddModal(false);
        setSuccess(false);
      }, 1500);

    } catch (err) {
      setError(err.message || 'Failed to add transaction');
    } finally {
      setSaving(false);
    }
  };

  // Handle modal close
  const handleCloseModal = () => {
    if (!saving) {
      setShowAddModal(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        item: '',
        amount: '',
        type: 'out'
      });
      setError(null);
      setSuccess(false);
    }
  };

  // Edit functions
  const handleEditClick = (transaction) => {
    setEditingId(transaction.id);
    setEditFormData({ ...transaction });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({});
  };

  const handleEditFormChange = (event, field) => {
    const value = field === 'amount' ? parseFloat(event.target.value) || 0 : event.target.value;
    setEditFormData({ ...editFormData, [field]: value });
  };

  const handleEditFormSubmit = () => {
    const newTransactions = transactions.map((transaction) => {
      if (transaction.id === editingId) {
        return editFormData;
      }
      return transaction;
    });

    setTransactions(newTransactions);
    setEditingId(null);
    setEditFormData({});
  };

  return (
    <div className="py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Cash Management</h1>
      </div>

      {/* Balance Display */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-700">Current Cash Balance</h2>
          <div className={`text-2xl font-bold ${calculateBalance() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${calculateBalance().toFixed(2)}
          </div>
        </div>
      </div>

      {/* Page size selector */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <label className="mr-2">Items per page:</label>
          <select
            className="border rounded p-1"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div>
          Showing {Math.min(indexOfFirstTransaction + 1, transactions.length)} to {Math.min(indexOfLastTransaction, transactions.length)} of {transactions.length} entries
        </div>
      </div>

      {/* Transactions table */}
      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th
                className="py-3 px-4 text-left cursor-pointer"
                onClick={() => requestSort('yearMonth')}
              >
                Year-Month {getSortIcon('yearMonth')}
              </th>
              <th
                className="py-3 px-4 text-left cursor-pointer"
                onClick={() => requestSort('item')}
              >
                Item {getSortIcon('item')}
              </th>
              <th
                className="py-3 px-4 text-left cursor-pointer"
                onClick={() => requestSort('amount')}
              >
                In {getSortIcon('amount')}
              </th>
              <th
                className="py-3 px-4 text-left cursor-pointer"
                onClick={() => requestSort('amount')}
              >
                Out {getSortIcon('amount')}
              </th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentTransactions.map((transaction) => (
              <tr key={transaction.id} className="border-t hover:bg-gray-50">
                {editingId === transaction.id ? (
                  // Edit mode
                  <>
                    <td className="py-2 px-4">
                      <input
                        type="date"
                        value={editFormData.date}
                        onChange={(e) => handleEditFormChange(e, 'date')}
                        className="border rounded p-1 w-full"
                      />
                    </td>
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        value={editFormData.item}
                        onChange={(e) => handleEditFormChange(e, 'item')}
                        className="border rounded p-1 w-full"
                      />
                    </td>
                    <td className="py-2 px-4">
                      {editFormData.type === 'in' ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editFormData.amount}
                          onChange={(e) => handleEditFormChange(e, 'amount')}
                          className="border rounded p-1 w-full"
                        />
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      {editFormData.type === 'out' ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editFormData.amount}
                          onChange={(e) => handleEditFormChange(e, 'amount')}
                          className="border rounded p-1 w-full"
                        />
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-2 px-4 text-center">
                      <button
                        className="text-green-600 hover:text-green-800 mr-2"
                        onClick={handleEditFormSubmit}
                      >
                        <FaSave className="inline" />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-800"
                        onClick={handleCancelEdit}
                      >
                        <FaTimes className="inline" />
                      </button>
                    </td>
                  </>
                ) : (
                  // View mode
                  <>
                    <td className="py-3 px-4">{formatYearMonth(transaction.date)}</td>
                    <td className="py-3 px-4">{transaction.item}</td>
                    <td className="py-3 px-4 text-green-600">
                      {transaction.type === 'in' ? `$${transaction.amount.toFixed(2)}` : '-'}
                    </td>
                    <td className="py-3 px-4 text-red-600">
                      {transaction.type === 'out' ? `$${transaction.amount.toFixed(2)}` : '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        className="text-blue-600 hover:text-blue-800"
                        onClick={() => handleEditClick(transaction)}
                      >
                        <FaEdit className="inline" />
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <div>
            Showing {indexOfFirstTransaction + 1} to {Math.min(indexOfLastTransaction, transactions.length)} of {transactions.length} entries
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded ${currentPage === 1
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded ${currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                  }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded ${currentPage === totalPages
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold mb-4">Add Cash Transaction</h2>

            {success && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-4">
                <p className="text-green-800 text-sm">✓ Transaction added successfully!</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  required
                  disabled={saving}
                />
              </div>

              {/* Item Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Item Description *
                </label>
                <input
                  type="text"
                  name="item"
                  value={formData.item}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="e.g., Coffee purchase, ATM withdrawal"
                  required
                  disabled={saving}
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount ($) *
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                  disabled={saving}
                />
              </div>

              {/* Transaction Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transaction Type *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  required
                  disabled={saving}
                >
                  <option value="out">Cash Out (Expense)</option>
                  <option value="in">Cash In (Income)</option>
                </select>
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
                  {saving ? 'Saving...' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}