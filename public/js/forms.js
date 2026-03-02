/**
 * Forms module - Gestión de formularios
 */

function toggleForm(type) {
    const formId = `${type}-form`;
    const form = document.getElementById(formId);
    form.classList.toggle('hidden');
    
    if (!form.classList.contains('hidden')) {
        clearForm(type);
    }
}

function clearForm(type) {
    const formSelector = `#${type}Form`;
    const form = document.querySelector(formSelector);
    if (form) {
        form.reset();
        form.querySelector(`#${type}Id`)?.removeAttribute('value');
        updateFormTitle(type, 'add');
    }
}

function updateFormTitle(type, action) {
    const title = document.getElementById(`${type}-form-title`);
    if (title) {
        title.textContent = action === 'add' 
            ? `Agregar ${type.charAt(0).toUpperCase() + type.slice(1)}`
            : `Editar ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    }
}

// Customer Forms
document.getElementById('customerForm')?.addEventListener('submit', handleCustomerSubmit);
document.getElementById('customerUploadForm')?.addEventListener('submit', handleCustomerUpload);

async function handleCustomerSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('customerId').value;
    const data = {
        customer_name: document.getElementById('customerName').value,
        customer_email: document.getElementById('customerEmail').value,
        customer_phone: document.getElementById('customerPhone').value,
        customer_address: document.getElementById('customerAddress').value
    };
    
    try {
        if (id) {
            await API.updateCustomer(id, data);
            showAlert('Cliente actualizado', 'success');
        } else {
            await API.createCustomer(data);
            showAlert('Cliente creado', 'success');
        }
        toggleForm('customer');
        await UI.loadCustomers();
    } catch (error) {
        showAlert('Error al guardar cliente', 'error');
    }
}

async function handleCustomerUpload(e) {
    e.preventDefault();
    
    const file = document.getElementById('customerFile').files[0];
    if (!file) return;
    
    try {
        await API.uploadCustomersCSV(file);
        showAlert('Clientes importados', 'success');
        document.getElementById('customerUploadForm').reset();
        await UI.loadCustomers();
    } catch (error) {
        showAlert('Error al importar archivo', 'error');
    }
}

async function editCustomer(id) {
    try {
        const customer = await API.getCustomer(id);
        document.getElementById('customerId').value = customer.id;
        document.getElementById('customerName').value = customer.customer_name;
        document.getElementById('customerEmail').value = customer.customer_email;
        document.getElementById('customerPhone').value = customer.customer_phone;
        document.getElementById('customerAddress').value = customer.customer_address;
        updateFormTitle('customer', 'edit');
        toggleForm('customer');
    } catch (error) {
        showAlert('Error al cargar cliente', 'error');
    }
}

async function deleteCustomer(id) {
    if (confirm('¿Está seguro de eliminar este cliente?')) {
        try {
            await API.deleteCustomer(id);
            showAlert('Cliente eliminado', 'success');
            await UI.loadCustomers();
        } catch (error) {
            showAlert('Error al eliminar cliente', 'error');
        }
    }
}

// Supplier Forms
document.getElementById('supplierForm')?.addEventListener('submit', handleSupplierSubmit);
document.getElementById('supplierUploadForm')?.addEventListener('submit', handleSupplierUpload);

async function handleSupplierSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('supplierId').value;
    const data = {
        supplier_name: document.getElementById('supplierName').value,
        supplier_contact: document.getElementById('supplierContact').value,
        supplier_email: document.getElementById('supplierEmail').value,
        supplier_phone: document.getElementById('supplierPhone').value,
        supplier_address: document.getElementById('supplierAddress').value
    };
    
    try {
        if (id) {
            await API.updateSupplier(id, data);
            showAlert('Proveedor actualizado', 'success');
        } else {
            await API.createSupplier(data);
            showAlert('Proveedor creado', 'success');
        }
        toggleForm('supplier');
        await UI.loadSuppliers();
    } catch (error) {
        showAlert('Error al guardar proveedor', 'error');
    }
}

async function handleSupplierUpload(e) {
    e.preventDefault();
    const file = document.getElementById('supplierFile').files[0];
    if (!file) return;
    
    try {
        await API.uploadSuppliersCSV(file);
        showAlert('Proveedores importados', 'success');
        document.getElementById('supplierUploadForm').reset();
        await UI.loadSuppliers();
    } catch (error) {
        showAlert('Error al importar archivo', 'error');
    }
}

async function editSupplier(id) {
    try {
        const supplier = await API.getSupplier(id);
        document.getElementById('supplierId').value = supplier.id;
        document.getElementById('supplierName').value = supplier.supplier_name;
        document.getElementById('supplierContact').value = supplier.supplier_contact || '';
        document.getElementById('supplierEmail').value = supplier.supplier_email || '';
        document.getElementById('supplierPhone').value = supplier.supplier_phone || '';
        document.getElementById('supplierAddress').value = supplier.supplier_address || '';
        updateFormTitle('supplier', 'edit');
        toggleForm('supplier');
    } catch (error) {
        showAlert('Error al cargar proveedor', 'error');
    }
}

async function deleteSupplier(id) {
    if (confirm('¿Está seguro de eliminar este proveedor?')) {
        try {
            await API.deleteSupplier(id);
            showAlert('Proveedor eliminado', 'success');
            await UI.loadSuppliers();
        } catch (error) {
            showAlert('Error al eliminar proveedor', 'error');
        }
    }
}

// Inventory Forms
document.getElementById('inventoryForm')?.addEventListener('submit', handleInventorySubmit);
document.getElementById('inventoryUploadForm')?.addEventListener('submit', handleInventoryUpload);

async function handleInventorySubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('inventoryId').value;
    const data = {
        product_name: document.getElementById('inventoryName').value,
        product_category: document.getElementById('inventoryCategory').value,
        quantity: parseInt(document.getElementById('inventoryQuantity').value),
        unit_price: parseFloat(document.getElementById('inventoryPrice').value),
        sku_product: document.getElementById('inventoryDescription').value
    };
    
    try {
        if (id) {
            await API.updateInventoryItem(id, data);
            showAlert('Producto actualizado', 'success');
        } else {
            await API.createInventoryItem(data);
            showAlert('Producto creado', 'success');
        }
        toggleForm('inventory');
        await UI.loadInventory();
    } catch (error) {
        showAlert('Error al guardar producto', 'error');
    }
}

async function handleInventoryUpload(e) {
    e.preventDefault();
    const file = document.getElementById('inventoryFile').files[0];
    if (!file) return;
    
    try {
        await API.uploadInventoryCSV(file);
        showAlert('Productos importados', 'success');
        document.getElementById('inventoryUploadForm').reset();
        await UI.loadInventory();
    } catch (error) {
        showAlert('Error al importar archivo', 'error');
    }
}

async function editInventory(id) {
    try {
        const item = await API.getInventoryItem(id);
        document.getElementById('inventoryId').value = item.id;
        document.getElementById('inventoryName').value = item.product_name;
        document.getElementById('inventoryCategory').value = item.product_category;
        document.getElementById('inventoryQuantity').value = item.quantity;
        document.getElementById('inventoryPrice').value = item.unit_price;
        document.getElementById('inventoryDescription').value = item.sku_product || '';
        updateFormTitle('inventory', 'edit');
        toggleForm('inventory');
    } catch (error) {
        showAlert('Error al cargar producto', 'error');
    }
}

async function deleteInventory(id) {
    if (confirm('¿Está seguro de eliminar este producto?')) {
        try {
            await API.deleteInventoryItem(id);
            showAlert('Producto eliminado', 'success');
            await UI.loadInventory();
        } catch (error) {
            showAlert('Error al eliminar producto', 'error');
        }
    }
}

// Sales Forms
document.getElementById('salesForm')?.addEventListener('submit', handleSalesSubmit);
document.getElementById('salesUploadForm')?.addEventListener('submit', handleSalesUpload);

async function handleSalesSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('salesId').value;
    const data = {
        transaction_id: 'TXN-' + Date.now(),
        customer_id: parseInt(document.getElementById('salesCustomerId').value),
        inventory_id: parseInt(document.getElementById('salesProductId').value),
        date: new Date().toISOString().split('T')[0],
        supplier_id: 1,
        unit_price: parseFloat(document.getElementById('salesPrice').value)
    };
    
    try {
        if (id) {
            await API.updateSale(id, data);
            showAlert('Venta actualizada', 'success');
        } else {
            await API.createSale(data);
            showAlert('Venta creada', 'success');
        }
        toggleForm('sales');
        await UI.loadSales();
    } catch (error) {
        showAlert('Error al guardar venta', 'error');
    }
}

async function handleSalesUpload(e) {
    e.preventDefault();
    const file = document.getElementById('salesFile').files[0];
    if (!file) return;
    
    try {
        await API.uploadSalesCSV(file);
        showAlert('Ventas importadas', 'success');
        document.getElementById('salesUploadForm').reset();
        await UI.loadSales();
    } catch (error) {
        showAlert('Error al importar archivo', 'error');
    }
}

async function editSale(id) {
    try {
        const sale = await API.getSale(id);
        document.getElementById('salesId').value = sale.id;
        document.getElementById('salesCustomerId').value = sale.customer_id;
        document.getElementById('salesProductId').value = sale.inventory_id;
        document.getElementById('salesQuantity').value = 1;
        document.getElementById('salesPrice').value = sale.unit_price || '';
        updateFormTitle('sales', 'edit');
        toggleForm('sales');
    } catch (error) {
        showAlert('Error al cargar venta', 'error');
    }
}

async function deleteSale(id) {
    if (confirm('¿Está seguro de eliminar esta venta?')) {
        try {
            await API.deleteSale(id);
            showAlert('Venta eliminada', 'success');
            await UI.loadSales();
        } catch (error) {
            showAlert('Error al eliminar venta', 'error');
        }
    }
}
