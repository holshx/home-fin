"use client"

import { useState, useEffect, useMemo } from 'react'

interface Income {
  id: string
  date: string
  amount: number
  currency: string
  type: string
  category: string
  subcategory: string
  account: string
  createdBy: string
  description?: string
  createdAt: string
}

// Sample data for demo
const sampleIncomes: Income[] = [
  {
    id: '1',
    date: '2024-12-15',
    amount: 5000.00,
    currency: 'EUR',
    type: 'Primary',
    category: 'Salary',
    subcategory: 'Monthly Salary',
    account: 'Primary Bank Account',
    createdBy: 'John Doe',
    description: 'December salary',
    createdAt: '2024-12-15T10:30:00Z'
  },
  {
    id: '2',
    date: '2024-12-10',
    amount: 1500.00,
    currency: 'EUR',
    type: 'Freelance',
    category: 'Consulting',
    subcategory: 'Web Development',
    account: 'Business Bank Account',
    createdBy: 'John Doe',
    description: 'Website project for client ABC',
    createdAt: '2024-12-10T09:15:00Z'
  },
  {
    id: '3',
    date: '2024-12-08',
    amount: 250.00,
    currency: 'EUR',
    type: 'Investment',
    category: 'Dividends',
    subcategory: 'Stock Dividends',
    account: 'Investment Account',
    createdBy: 'Jane Smith',
    description: 'Quarterly dividends from portfolio',
    createdAt: '2024-12-08T16:45:00Z'
  },
  {
    id: '4',
    date: '2024-12-05',
    amount: 800.00,
    currency: 'EUR',
    type: 'Side Business',
    category: 'Sales',
    subcategory: 'Product Sales',
    account: 'Business Bank Account',
    createdBy: 'Jane Smith',
    description: 'Online store sales',
    createdAt: '2024-12-05T14:20:00Z'
  },
  {
    id: '5',
    date: '2024-12-03',
    amount: 120.00,
    currency: 'EUR',
    type: 'Rental',
    category: 'Property',
    subcategory: 'Room Rental',
    account: 'Primary Bank Account',
    createdBy: 'Mike Johnson',
    description: 'Room rent for December',
    createdAt: '2024-12-03T11:30:00Z'
  },
  {
    id: '6',
    date: '2024-12-01',
    amount: 45.00,
    currency: 'EUR',
    type: 'Other',
    category: 'Refund',
    subcategory: 'Tax Refund',
    account: 'Primary Bank Account',
    createdBy: 'John Doe',
    description: 'Tax refund from overpayment',
    createdAt: '2024-12-01T09:15:00Z'
  }
]

export default function IncomesPage() {
  const [incomes, setIncomes] = useState<Income[]>(sampleIncomes)
  const [showForm, setShowForm] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    currency: 'EUR',
    type: '',
    category: '',
    subcategory: '',
    account: '',
    description: ''
  })
  
  // Date range filter
  const [dateRange, setDateRange] = useState({
    startDate: '2024-12-01',
    endDate: '2024-12-31'
  })
  
  // Other filters
  const [filters, setFilters] = useState({
    amountMin: '',
    amountMax: '',
    type: '',
    category: '',
    account: '',
    createdBy: ''
  })

  // Get unique values for filter dropdowns
  const uniqueTypes = useMemo(() => [...new Set(incomes.map(i => i.type))], [incomes])
  const uniqueCategories = useMemo(() => [...new Set(incomes.map(i => i.category))], [incomes])
  const uniqueAccounts = useMemo(() => [...new Set(incomes.map(i => i.account))], [incomes])
  const uniqueCreatedBy = useMemo(() => [...new Set(incomes.map(i => i.createdBy))], [incomes])

  // Filter incomes based on all filters
  const filteredIncomes = useMemo(() => {
    return incomes.filter(income => {
      const incomeDate = new Date(income.date)
      const startDate = new Date(dateRange.startDate)
      const endDate = new Date(dateRange.endDate)
      
      // Date range filter
      if (incomeDate < startDate || incomeDate > endDate) return false
      
      // Amount range filter
      if (filters.amountMin && income.amount < parseFloat(filters.amountMin)) return false
      if (filters.amountMax && income.amount > parseFloat(filters.amountMax)) return false
      
      // Other filters
      if (filters.type && income.type !== filters.type) return false
      if (filters.category && income.category !== filters.category) return false
      if (filters.account && income.account !== filters.account) return false
      if (filters.createdBy && income.createdBy !== filters.createdBy) return false
      
      return true
    })
  }, [incomes, dateRange, filters])

  // Chart data for bar chart
  const chartData = useMemo(() => {
    const categoryTotals = filteredIncomes.reduce((acc, income) => {
      acc[income.category] = (acc[income.category] || 0) + income.amount
      return acc
    }, {} as Record<string, number>)
    
    return Object.entries(categoryTotals)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)
  }, [filteredIncomes])

  const deleteIncome = (id: string) => {
    if (confirm('Are you sure you want to delete this income?')) {
      setIncomes(incomes.filter(income => income.id !== id))
    }
  }

  const addIncome = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.amount || !formData.type || !formData.category || !formData.subcategory || !formData.account) {
      alert('Please fill in all required fields')
      return
    }

    const newIncome: Income = {
      id: Date.now().toString(),
      date: formData.date,
      amount: parseFloat(formData.amount),
      currency: formData.currency,
      type: formData.type,
      category: formData.category,
      subcategory: formData.subcategory,
      account: formData.account,
      createdBy: 'Current User', // This would come from auth in real app
      description: formData.description,
      createdAt: new Date().toISOString()
    }

    setIncomes([newIncome, ...incomes])
    setShowForm(false)
    setFormData({
      date: new Date().toISOString().split('T')[0],
      amount: '',
      currency: 'EUR',
      type: '',
      category: '',
      subcategory: '',
      account: '',
      description: ''
    })
  }

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const clearFilters = () => {
    setFilters({
      amountMin: '',
      amountMax: '',
      type: '',
      category: '',
      account: '',
      createdBy: ''
    })
    setDateRange({
      startDate: '2024-12-01',
      endDate: '2024-12-31'
    })
  }

  const totalAmount = filteredIncomes.reduce((sum, income) => sum + income.amount, 0)

  return (
    <div className="container">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Incomes</h1>
          <p className="dashboard-subtitle">
            Track and analyze your income sources
          </p>
        </div>
        <div className="header-actions-expenses">
          <button 
            className="btn-secondary"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
          <button 
            className="btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add Income'}
          </button>
        </div>
      </div>

      {/* Add Income Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Add New Income</h2>
              <button 
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={addIncome} className="income-form">
              <div className="form-grid">
                {/* Date */}
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleFormChange('date', e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                {/* Amount */}
                <div className="form-group">
                  <label className="form-label">Amount *</label>
                  <div className="input-with-currency">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => handleFormChange('amount', e.target.value)}
                      className="form-input"
                      required
                    />
                    <span className="currency-label">EUR</span>
                  </div>
                </div>

                {/* Type */}
                <div className="form-group">
                  <label className="form-label">Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleFormChange('type', e.target.value)}
                    className="form-select"
                    required
                  >
                    <option value="">Select type</option>
                    <option value="Primary">Primary</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Investment">Investment</option>
                    <option value="Side Business">Side Business</option>
                    <option value="Rental">Rental</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Category */}
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleFormChange('category', e.target.value)}
                    className="form-select"
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Salary">Salary</option>
                    <option value="Consulting">Consulting</option>
                    <option value="Dividends">Dividends</option>
                    <option value="Sales">Sales</option>
                    <option value="Property">Property</option>
                    <option value="Refund">Refund</option>
                    <option value="Bonus">Bonus</option>
                    <option value="Commission">Commission</option>
                  </select>
                </div>

                {/* Subcategory */}
                <div className="form-group">
                  <label className="form-label">Subcategory *</label>
                  <select
                    value={formData.subcategory}
                    onChange={(e) => handleFormChange('subcategory', e.target.value)}
                    className="form-select"
                    required
                  >
                    <option value="">Select subcategory</option>
                    {/* Salary subcategories */}
                    {formData.category === 'Salary' && (
                      <>
                        <option value="Monthly Salary">Monthly Salary</option>
                        <option value="Weekly Salary">Weekly Salary</option>
                        <option value="Hourly Wages">Hourly Wages</option>
                      </>
                    )}
                    {/* Consulting subcategories */}
                    {formData.category === 'Consulting' && (
                      <>
                        <option value="Web Development">Web Development</option>
                        <option value="Design Services">Design Services</option>
                        <option value="Business Consulting">Business Consulting</option>
                        <option value="Technical Consulting">Technical Consulting</option>
                      </>
                    )}
                    {/* Investment subcategories */}
                    {formData.category === 'Dividends' && (
                      <>
                        <option value="Stock Dividends">Stock Dividends</option>
                        <option value="Mutual Fund Dividends">Mutual Fund Dividends</option>
                        <option value="Bond Interest">Bond Interest</option>
                      </>
                    )}
                    {/* Sales subcategories */}
                    {formData.category === 'Sales' && (
                      <>
                        <option value="Product Sales">Product Sales</option>
                        <option value="Service Sales">Service Sales</option>
                        <option value="Digital Products">Digital Products</option>
                      </>
                    )}
                    {/* Property subcategories */}
                    {formData.category === 'Property' && (
                      <>
                        <option value="Room Rental">Room Rental</option>
                        <option value="Property Rental">Property Rental</option>
                        <option value="Parking Rental">Parking Rental</option>
                      </>
                    )}
                    {/* Other categories */}
                    {(formData.category === 'Refund' || formData.category === 'Bonus' || formData.category === 'Commission') && (
                      <>
                        <option value="Tax Refund">Tax Refund</option>
                        <option value="Insurance Refund">Insurance Refund</option>
                        <option value="Annual Bonus">Annual Bonus</option>
                        <option value="Performance Bonus">Performance Bonus</option>
                        <option value="Sales Commission">Sales Commission</option>
                        <option value="Referral Commission">Referral Commission</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Account */}
                <div className="form-group">
                  <label className="form-label">Account *</label>
                  <select
                    value={formData.account}
                    onChange={(e) => handleFormChange('account', e.target.value)}
                    className="form-select"
                    required
                  >
                    <option value="">Select account</option>
                    <option value="Primary Bank Account">Primary Bank Account</option>
                    <option value="Business Bank Account">Business Bank Account</option>
                    <option value="Investment Account">Investment Account</option>
                    <option value="Savings Account">Savings Account</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="form-group full-width">
                <label className="form-label">Description</label>
                <textarea
                  placeholder="Add a description (optional)"
                  value={formData.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  className="form-textarea"
                  rows={3}
                />
              </div>

              {/* Form Actions */}
              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Add Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters Section */}
      {showFilters && (
        <div className="filters-container">
          <div className="filters-header">
            <h3 className="filters-title">Filters</h3>
            <button className="btn-clear" onClick={clearFilters}>
              Clear All
            </button>
          </div>
          
          <div className="filters-grid">
            {/* Date Range */}
            <div className="filter-group">
              <label className="filter-label">Date Range</label>
              <div className="date-range-inputs">
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                  className="form-input"
                />
                <span className="date-separator">to</span>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                  className="form-input"
                />
              </div>
            </div>

            {/* Amount Range */}
            <div className="filter-group">
              <label className="filter-label">Amount Range (EUR)</label>
              <div className="price-range-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.amountMin}
                  onChange={(e) => setFilters({...filters, amountMin: e.target.value})}
                  className="form-input"
                />
                <span className="price-separator">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.amountMax}
                  onChange={(e) => setFilters({...filters, amountMax: e.target.value})}
                  className="form-input"
                />
              </div>
            </div>

            {/* Type Filter */}
            <div className="filter-group">
              <label className="filter-label">Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({...filters, type: e.target.value})}
                className="form-select"
              >
                <option value="">All Types</option>
                {uniqueTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div className="filter-group">
              <label className="filter-label">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
                className="form-select"
              >
                <option value="">All Categories</option>
                {uniqueCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Account Filter */}
            <div className="filter-group">
              <label className="filter-label">Account</label>
              <select
                value={filters.account}
                onChange={(e) => setFilters({...filters, account: e.target.value})}
                className="form-select"
              >
                <option value="">All Accounts</option>
                {uniqueAccounts.map(account => (
                  <option key={account} value={account}>{account}</option>
                ))}
              </select>
            </div>

            {/* Created By Filter */}
            <div className="filter-group">
              <label className="filter-label">Created By</label>
              <select
                value={filters.createdBy}
                onChange={(e) => setFilters({...filters, createdBy: e.target.value})}
                className="form-select"
              >
                <option value="">All Users</option>
                {uniqueCreatedBy.map(user => (
                  <option key={user} value={user}>{user}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="stats-summary">
        <div className="summary-card">
          <div className="summary-label">Total Income</div>
          <div className="summary-value income-positive">€{totalAmount.toFixed(2)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Number of Incomes</div>
          <div className="summary-value">{filteredIncomes.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Average Amount</div>
          <div className="summary-value income-positive">
            €{filteredIncomes.length ? (totalAmount / filteredIncomes.length).toFixed(2) : '0.00'}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        {/* Category Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Income by Category</h3>
            <p className="chart-subtitle">Total amount per category</p>
          </div>
          <div className="bar-chart">
            {chartData.length === 0 ? (
              <div className="chart-empty">
                No data available for selected filters
              </div>
            ) : (
              chartData.map((item, index) => {
                const maxValue = Math.max(...chartData.map(d => d.total))
                const percentage = (item.total / maxValue) * 100
                
                return (
                  <div key={item.category} className="bar-item">
                    <div className="bar-label">
                      <span className="bar-category">{item.category}</span>
                      <span className="bar-value">€{item.total.toFixed(2)}</span>
                    </div>
                    <div className="bar-wrapper">
                      <div 
                        className="bar-fill income-bar" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Account Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Income by Account</h3>
            <p className="chart-subtitle">Total amount per account</p>
          </div>
          <div className="bar-chart">
            {(() => {
              const accountTotals = filteredIncomes.reduce((acc, income) => {
                acc[income.account] = (acc[income.account] || 0) + income.amount
                return acc
              }, {} as Record<string, number>)
              
              const accountData = Object.entries(accountTotals)
                .map(([account, total]) => ({ account, total }))
                .sort((a, b) => b.total - a.total)

              if (accountData.length === 0) {
                return (
                  <div className="chart-empty">
                    No data available for selected filters
                  </div>
                )
              }

              const maxValue = Math.max(...accountData.map(d => d.total))

              return accountData.map((item) => {
                const percentage = (item.total / maxValue) * 100
                
                return (
                  <div key={item.account} className="bar-item">
                    <div className="bar-label">
                      <span className="bar-category">{item.account}</span>
                      <span className="bar-value">€{item.total.toFixed(2)}</span>
                    </div>
                    <div className="bar-wrapper">
                      <div 
                        className="bar-fill income-bar" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })
            })()}
          </div>
        </div>
      </div>

      {/* Incomes Table */}
      <div className="table-container">
        <div className="table-header">
          <h3 className="table-title">
            All Incomes ({filteredIncomes.length})
          </h3>
        </div>

        {filteredIncomes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💰</div>
            <h3 className="empty-title">No incomes found</h3>
            <p className="empty-subtitle">
              {incomes.length === 0 
                ? "Add your first income to get started"
                : "Try adjusting your filters to see more results"
              }
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Subcategory</th>
                  <th>Account</th>
                  <th>Created By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredIncomes.map((income) => (
                  <tr key={income.id}>
                    <td className="date-cell">
                      {new Date(income.date).toLocaleDateString('en-GB')}
                    </td>
                    <td className="amount-cell">
                      <span className="amount income-positive">€{income.amount.toFixed(2)}</span>
                    </td>
                    <td>
                      <span className={`type-badge ${income.type.toLowerCase().replace(/\s+/g, '-')}`}>
                        {income.type}
                      </span>
                    </td>
                    <td className="category-cell">{income.category}</td>
                    <td className="subcategory-cell">{income.subcategory}</td>
                    <td className="account-cell">
                      <span className="account-badge">
                        {income.account}
                      </span>
                    </td>
                    <td className="user-cell">{income.createdBy}</td>
                    <td>
                      <div className="table-actions">
                        <button 
                          className="btn-action edit"
                          onClick={() => alert('Edit functionality will be added later')}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn-action delete"
                          onClick={() => deleteIncome(income.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}