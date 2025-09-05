// components/Navbar.js
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { filesApi } from '../api/api';

const Navbar = () => {
  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState('costco');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const pathname = usePathname();

  const ActionButton = ({ label, onClick }) => {
    return (
      <button
        onClick={onClick}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors text-sm"
      >
        {label}
      </button>
    )
  }

  const UploadButton = () => ActionButton({
    label: 'Upload',
    onClick: () => setShowUploadModal(true)
  });

  const AddAccountButton = () => ActionButton({
    label: 'Add Account',
    onClick: () => {
      // Check if we're on the investments page and trigger the modal
      if (pathname === '/investments') {
        // We need to communicate with the investments page
        // For now, we'll use a custom event
        window.dispatchEvent(new CustomEvent('openAddAccountModal'));
      } else {
        console.log('Add account clicked');
      }
    }
  });

  const AddBalanceButton = () => ActionButton({
    label: 'Add Balance',
    onClick: () => {
      // Check if we're on the investments page and trigger the modal
      if (pathname === '/investments') {
        window.dispatchEvent(new CustomEvent('openAddBalanceModal'));
      } else {
        console.log('Add balance clicked');
      }
    }
  });

  const AddTransactionButton = () => ActionButton({
    label: 'Add Transaction',
    onClick: () => {
      // Check if we're on the cash page and trigger the modal
      if (pathname === '/cash') {
        window.dispatchEvent(new CustomEvent('openAddCashTransactionModal'));
      } else {
        console.log('Add transaction clicked');
      }
    }
  });

  const navItems = [
    { key: 'dashboard', name: 'Dashboard', path: '/', action: [UploadButton] },
    { key: 'expenses', name: 'Expenses', path: '/expenses', action: [UploadButton] },
    { key: 'incomes', name: 'Incomes', path: '/incomes', action: [UploadButton] },
    { key: 'investments', name: 'Invest', path: '/investments', action: [AddAccountButton, AddBalanceButton] },
    { key: 'cash', name: 'Cash', path: '/cash', action: [AddTransactionButton] },
    { key: 'loans', name: 'Loans', path: '/loans', action: [] },
  ];

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = [
        'text/csv',
        'application/json',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];

      if (allowedTypes.includes(file.type) || file.name.endsWith('.csv') || file.name.endsWith('.json') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setSelectedFile(file);
        setUploadError(null);
      } else {
        setUploadError('Please select a CSV, JSON, or Excel file');
        setSelectedFile(null);
      }
    }
  };

  // Handle file upload using the API module
  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please select a file');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      // Use the centralized API function for upload
      const result = await filesApi.upload(selectedFile, selectedAccount);
      console.log('Upload successful:', result);

      // Close modal and reset state
      setShowUploadModal(false);
      setSelectedFile(null);
      setSelectedAccount('costco');

      // Optionally reload data or trigger a refresh
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // Handle modal close
  const handleCloseModal = () => {
    if (!uploading) {
      setShowUploadModal(false);
      setSelectedFile(null);
      setSelectedAccount('costco');
      setUploadError(null);
    }
  };

  // Determine which action buttons to show based on current path
  const navItem = navItems.find(item => item.path === pathname);

  return (
    <>
      {/* Main Header */}
      <nav className="bg-white shadow">
        <div className="container mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-xl font-bold text-gray-800">Finances App</span>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.path}
                    className={`${pathname === item.path
                      ? 'border-indigo-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                      } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="-mr-2 flex items-center sm:hidden">
              {/* Mobile menu button - not implemented yet */}
              <button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500">
                <span className="sr-only">Open main menu</span>
                {/* Icon will go here */}
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Sub Header - Action Bar */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-12">

            <div className="flex items-center space-x-4">
              {/* Page-specific content can go here */}
            </div>
            <div className="flex items-center space-x-3">
              {
                navItem && navItem.action.map((Button,i) => (
                  <Button key={`${navItem.key}-${i}`} />
                ))
              }
            </div>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold mb-4">Upload Financial Data</h2>

            <div className="space-y-4">
              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <input
                  type="file"
                  accept=".csv,.json,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="w-full border border-gray-300 rounded-md p-2 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  disabled={uploading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: CSV, JSON, Excel (.xlsx, .xls)
                </p>
              </div>

              {/* Account Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account
                </label>
                <select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
                  disabled={uploading}
                >
                  <option value="costco">Costco</option>
                  <option value="deposit">Deposit</option>
                  <option value="savings">Savings</option>
                  <option value="credit">Credit</option>
                </select>
              </div>

              {/* Selected File Display */}
              {selectedFile && (
                <div className="bg-gray-50 p-3 rounded-md">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Selected file:</span> {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Size: {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              )}

              {/* Error Display */}
              {uploadError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-800 text-sm">{uploadError}</p>
                </div>
              )}
            </div>

            {/* Modal Buttons */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={handleCloseModal}
                disabled={uploading}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar; 