/**
 * API module - Manejo de peticiones al servidor
 */

const API_BASE = '/api';

const API = {
    // Customers
    async getCustomers() {
        const response = await fetch(`${API_BASE}/customers`);
        const data = await response.json();
        return data.customers || data || [];
    },
    
    async getCustomer(id) {
        const response = await fetch(`${API_BASE}/customers/${id}`);
        return response.json();
    },
    
    async createCustomer(data) {
        const response = await fetch(`${API_BASE}/customers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async updateCustomer(id, data) {
        const response = await fetch(`${API_BASE}/customers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async deleteCustomer(id) {
        const response = await fetch(`${API_BASE}/customers/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },
    
    async uploadCustomersCSV(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_BASE}/customers/upload`, {
            method: 'POST',
            body: formData
        });
        return response.json();
    },
    
    // Suppliers
    async getSuppliers() {
        const response = await fetch(`${API_BASE}/suppliers`);
        const data = await response.json();
        return data.suppliers || data || [];
    },
    
    async getSupplier(id) {
        const response = await fetch(`${API_BASE}/suppliers/${id}`);
        return response.json();
    },
    
    async createSupplier(data) {
        const response = await fetch(`${API_BASE}/suppliers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async updateSupplier(id, data) {
        const response = await fetch(`${API_BASE}/suppliers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async deleteSupplier(id) {
        const response = await fetch(`${API_BASE}/suppliers/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },
    
    async uploadSuppliersCSV(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_BASE}/suppliers/upload`, {
            method: 'POST',
            body: formData
        });
        return response.json();
    },
    
    // Inventory
    async getInventory() {
        const response = await fetch(`${API_BASE}/inventory`);
        const data = await response.json();
        return data.products || data || [];
    },
    
    async getInventoryItem(id) {
        const response = await fetch(`${API_BASE}/inventory/${id}`);
        return response.json();
    },
    
    async createInventoryItem(data) {
        const response = await fetch(`${API_BASE}/inventory`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async updateInventoryItem(id, data) {
        const response = await fetch(`${API_BASE}/inventory/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async deleteInventoryItem(id) {
        const response = await fetch(`${API_BASE}/inventory/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },
    
    async uploadInventoryCSV(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_BASE}/inventory/upload`, {
            method: 'POST',
            body: formData
        });
        return response.json();
    },
    
    // Sales
    async getSales() {
        const response = await fetch(`${API_BASE}/sales`);
        const data = await response.json();
        return data.sales || data || [];
    },
    
    async getSale(id) {
        const response = await fetch(`${API_BASE}/sales/${id}`);
        return response.json();
    },
    
    async createSale(data) {
        const response = await fetch(`${API_BASE}/sales`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async updateSale(id, data) {
        const response = await fetch(`${API_BASE}/sales/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    },
    
    async deleteSale(id) {
        const response = await fetch(`${API_BASE}/sales/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },
    
    async uploadSalesCSV(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_BASE}/sales/upload`, {
            method: 'POST',
            body: formData
        });
        return response.json();
    }
};
