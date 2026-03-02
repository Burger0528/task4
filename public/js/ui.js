/**
 * UI module - Gestión de interfaz y navegación
 */

const UI = {
    currentSection: 'dashboard',
    
    init() {
        this.setupNavigation();
        this.loadDashboard();
    },
    
    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSection(e.currentTarget.dataset.section);
            });
        });
    },
    
    switchSection(section) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        
        // Show selected section
        const target = document.getElementById(`${section}-section`);
        if (target) target.classList.add('active');
        
        // Update active nav state
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
        
        this.currentSection = section;
        
        // Load section data
        this.loadSectionData(section);
    },
    
    async loadSectionData(section) {
        try {
            switch(section) {
                case 'dashboard':
                    await this.loadDashboard();
                    break;
                case 'bi':
                    this.loadBISection();
                    break;
                case 'customers':
                    await this.loadCustomers();
                    break;
                case 'suppliers':
                    await this.loadSuppliers();
                    break;
                case 'inventory':
                    await this.loadInventory();
                    break;
                case 'sales':
                    await this.loadSales();
                    break;
            }
        } catch (error) {
            showAlert('Error al cargar datos', 'error');
            console.error(error);
        }
    },

    loadBISection() {
        // Initialize BI view with supplier analysis
        window.openBIView('suppliers');
    },
    
    async loadDashboard() {
        try {
            const [customers, suppliers, inventory, sales] = await Promise.all([
                API.getCustomers(),
                API.getSuppliers(),
                API.getInventory(),
                API.getSales()
            ]);
            
            document.getElementById('stat-customers').textContent = customers.length || 0;
            document.getElementById('stat-suppliers').textContent = suppliers.length || 0;
            document.getElementById('stat-inventory').textContent = inventory.length || 0;
            document.getElementById('stat-sales').textContent = sales.length || 0;
        } catch (error) {
            console.error('Error loading dashboard:', error);
        }
    },
    
    async loadCustomers() {
        try {
            const customers = await API.getCustomers();
            this.renderCustomersTable(customers);
        } catch (error) {
            showAlert('Error al cargar clientes', 'error');
        }
    },
    
    renderCustomersTable(customers) {
        const tbody = document.getElementById('customersTableBody');
        tbody.innerHTML = customers.map(customer => `
            <tr>
                <td>${customer.id}</td>
                <td>${customer.customer_name}</td>
                <td>${customer.customer_email}</td>
                <td>${customer.customer_phone || ''}</td>
                <td>${customer.customer_address || ''}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="editCustomer(${customer.id})" title="Editar cliente">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCustomer(${customer.id})" title="Eliminar cliente">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </td>
            </tr>
        `).join('');
    },
    
    async loadSuppliers() {
        try {
            const suppliers = await API.getSuppliers();
            this.renderSuppliersTable(suppliers);
        } catch (error) {
            showAlert('Error al cargar proveedores', 'error');
        }
    },
    
    renderSuppliersTable(suppliers) {
        const tbody = document.getElementById('suppliersTableBody');
        tbody.innerHTML = suppliers.map(supplier => `
            <tr>
                <td>${supplier.id}</td>
                <td>${supplier.supplier_name}</td>
                <td>${supplier.supplier_name}</td>
                <td>${supplier.supplier_email || ''}</td>
                <td>${supplier.supplier_address || ''}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="editSupplier(${supplier.id})" title="Editar proveedor">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteSupplier(${supplier.id})" title="Eliminar proveedor">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </td>
            </tr>
        `).join('');
    },
    
    async loadInventory() {
        try {
            const inventory = await API.getInventory();
            this.renderInventoryTable(inventory);
        } catch (error) {
            showAlert('Error al cargar inventario', 'error');
        }
    },
    
    renderInventoryTable(inventory) {
        const tbody = document.getElementById('inventoryTableBody');
        tbody.innerHTML = inventory.map(item => {
            const total = item.total_line_value || (item.quantity * item.unit_price);
            return `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.product_name}</td>
                    <td>${item.product_category}</td>
                    <td>${item.quantity}</td>
                    <td>${formatCurrency(item.unit_price)}</td>
                    <td>${formatCurrency(total)}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="editInventory(${item.id})" title="Editar producto">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteInventory(${item.id})" title="Eliminar producto">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    async loadSales() {
        try {
            const sales = await API.getSales();
            this.renderSalesTable(sales);
        } catch (error) {
            showAlert('Error al cargar ventas', 'error');
        }
    },
    
    renderSalesTable(sales) {
        const tbody = document.getElementById('salesTableBody');
        tbody.innerHTML = sales.map(sale => {
            const total = sale.unit_price || 0;
            return `
                <tr>
                    <td>${sale.transaction_id}</td>
                    <td>${sale.customer_name || sale.customer_id}</td>
                    <td>${sale.product_name || sale.inventory_id}</td>
                    <td>1</td>
                    <td>${formatCurrency(sale.unit_price || 0)}</td>
                    <td>${formatCurrency(total)}</td>
                    <td>${formatDate(sale.date || sale.created_at)}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="editSale(${sale.id})" title="Editar venta">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteSale(${sale.id})" title="Eliminar venta">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
};
