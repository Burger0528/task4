/**
 * BI Views - Renderización de vistas de Business Intelligence
 */

// ────────────────────────────────────────────────────────────────────────────
// VIEW: SUPPLIER ANALYSIS
// ────────────────────────────────────────────────────────────────────────────
window.loadSupplierAnalysisView = async function() {
    const container = document.getElementById('bi-supplier-analysis');
    container.innerHTML = '<div class="loading">Cargando análisis de proveedores...</div>';

    const data = await window.getSupplierAnalysis();

    if (!data || data.length === 0) {
        container.innerHTML = '<p class="no-data">No hay datos en MongoDB para análisis de proveedores. Importa transacciones en BI → Importar Datos.</p>';
        return;
    }

    const html = `
        <div class="bi-section">
            <h3>Análisis de Proveedores</h3>
            <p class="subtitle">Proveedores ordenados por cantidad de productos vendidos</p>
            
            <div class="bi-table-wrapper">
                <table class="bi-table">
                    <thead>
                        <tr>
                            <th>Proveedor</th>
                            <th>Total Items</th>
                            <th>Valor Inventario</th>
                            <th>Transacciones</th>
                            <th>Categorías</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map((supplier, idx) => `
                            <tr class="bi-row" style="animation-delay: ${idx * 0.05}s">
                                <td><strong>${supplier.supplierName || supplier._id}</strong></td>
                                <td class="number">${supplier.totalItems}</td>
                                <td class="currency">$${supplier.totalInventoryValue?.toFixed(2) || '0.00'}</td>
                                <td class="number">${supplier.transactionCount}</td>
                                <td class="tags">
                                    ${(supplier.categories || []).map(cat => 
                                        `<span class="tag">${cat}</span>`
                                    ).join('')}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="bi-stats">
                <div class="stat-mini">
                    <span class="label">Proveedores Activos</span>
                    <span class="value">${data.length}</span>
                </div>
                <div class="stat-mini">
                    <span class="label">Total Items</span>
                    <span class="value">${data.reduce((sum, s) => sum + s.totalItems, 0)}</span>
                </div>
                <div class="stat-mini">
                    <span class="label">Inv. Total</span>
                    <span class="value">$${data.reduce((sum, s) => sum + (s.totalInventoryValue || 0), 0).toFixed(2)}</span>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

// ────────────────────────────────────────────────────────────────────────────
// VIEW: CUSTOMER BEHAVIOR
// ────────────────────────────────────────────────────────────────────────────
window.loadCustomerBehaviorView = async function() {
    const container = document.getElementById('bi-customer-behavior');
    container.innerHTML = `
        <div class="bi-section">
            <h3>Comportamiento del Cliente</h3>
            
            <div class="bi-controls">
                <label>Seleccionar Cliente:</label>
                <input 
                    type="text" 
                    id="customer-select-input" 
                    placeholder="ID del cliente..."
                    class="input-field"
                >
                <button onclick="searchCustomerBehavior()" class="btn btn-primary">Buscar</button>
            </div>

            <div id="customer-behavior-results"></div>
        </div>
    `;
}

async function searchCustomerBehavior() {
    const customerId = document.getElementById('customer-select-input').value.trim();
    
    if (!customerId) {
        showAlert('Por favor ingresa un ID de cliente', 'warning');
        return;
    }

    const resultsContainer = document.getElementById('customer-behavior-results');
    resultsContainer.innerHTML = '<div class="loading">Cargando historial...</div>';

    const data = await window.getCustomerBehavior(customerId);

    if (!data || !data.customerInfo) {
        resultsContainer.innerHTML = '<p class="no-data">No se encontró cliente</p>';
        return;
    }

    const { customerInfo, transactions } = data;

    const html = `
        <div class="bi-customer-detail">
            <div class="customer-summary">
                <h4>${customerInfo.customerName || customerId}</h4>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="label">Transacciones</span>
                        <span class="value">${customerInfo.totalTransactions}</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Total Gastado</span>
                        <span class="value">$${customerInfo.totalSpent.toFixed(2)}</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Items Comprados</span>
                        <span class="value">${customerInfo.totalItems}</span>
                    </div>
                    <div class="summary-item">
                        <span class="label">Gasto Promedio</span>
                        <span class="value">$${customerInfo.averageTransaction.toFixed(2)}</span>
                    </div>
                </div>
                <div class="categories-list">
                    <strong>Categorías de Interés:</strong>
                    ${customerInfo.categories.map(cat => `<span class="tag">${cat}</span>`).join('')}
                </div>
            </div>

            <h5>Historial de Compras</h5>
            <div class="bi-table-wrapper">
                <table class="bi-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Producto</th>
                            <th>Cantidad</th>
                            <th>Precio Unitario</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${transactions.map((trans, idx) => 
                            trans.items.map((item, itemIdx) => `
                                <tr class="bi-row" style="animation-delay: ${(idx * 0.05 + itemIdx * 0.02)}s">
                                    ${itemIdx === 0 ? `<td rowspan="${trans.items.length}"><small>${new Date(trans.date).toLocaleDateString('es-ES')}</small></td>` : ''}
                                    <td>${item.productName}</td>
                                    <td class="number">${item.quantity}</td>
                                    <td class="currency">$${item.unitPrice.toFixed(2)}</td>
                                    <td class="currency"><strong>$${item.totalPrice.toFixed(2)}</strong></td>
                                </tr>
                            `).join('')
                        ).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    resultsContainer.innerHTML = html;
}

// ────────────────────────────────────────────────────────────────────────────
// VIEW: STAR PRODUCTS
// ────────────────────────────────────────────────────────────────────────────
window.loadStarProductsView = async function() {
    const container = document.getElementById('bi-star-products');
    container.innerHTML = '<div class="loading">Cargando productos...</div>';

    const data = await window.getStarProducts();

    if (!data) {
        container.innerHTML = '<p class="no-data">Error al cargar productos</p>';
        return;
    }

    const { products, availableCategories, selectedCategory } = data;

    const html = `
        <div class="bi-section">
            <h3>Productos Estrella</h3>
            <p class="subtitle">Productos más vendidos ordenados por ingresos generados</p>
            
            <div class="bi-controls">
                <label>Filtrar por Categoría:</label>
                <select id="category-filter" onchange="filterStarProducts()" class="input-field">
                    <option value="">Todas las Categorías</option>
                    ${availableCategories.map(cat => 
                        `<option value="${cat}" ${selectedCategory === cat ? 'selected' : ''}>${cat}</option>`
                    ).join('')}
                </select>
            </div>

            <div id="star-products-table"></div>
        </div>
    `;

    container.innerHTML = html;
    renderStarProductsTable(products);
}

function renderStarProductsTable(products) {
    const tableContainer = document.getElementById('star-products-table');

    if (!products || products.length === 0) {
        tableContainer.innerHTML = '<p class="no-data">No hay productos en esta categoría</p>';
        return;
    }

    const html = `
        <div class="bi-table-wrapper">
            <table class="bi-table">
                <thead>
                    <tr>
                        <th>Posición</th>
                        <th>Producto</th>
                        <th>Categoría</th>
                        <th>Cantidad Vendida</th>
                        <th>Ingresos Totales</th>
                        <th>Precio Promedio</th>
                        <th>Transacciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map((product, idx) => `
                        <tr class="bi-row" style="animation-delay: ${idx * 0.05}s">
                            <td class="position">
                                <span class="badge">#${idx + 1}</span>
                            </td>
                            <td><strong>${product.productName}</strong></td>
                            <td><span class="tag">${product.category}</span></td>
                            <td class="number">${product.totalQuantity}</td>
                            <td class="currency"><strong>$${product.totalRevenue.toFixed(2)}</strong></td>
                            <td class="currency">$${product.averageUnitPrice.toFixed(2)}</td>
                            <td class="number">${product.transactionCount}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="bi-stats">
            <div class="stat-mini">
                <span class="label">Productos Top</span>
                <span class="value">${products.length}</span>
            </div>
            <div class="stat-mini">
                <span class="label">Total Vendido</span>
                <span class="value">${products.reduce((sum, p) => sum + p.totalQuantity, 0)}</span>
            </div>
            <div class="stat-mini">
                <span class="label">Ingresos</span>
                <span class="value">$${products.reduce((sum, p) => sum + p.totalRevenue, 0).toFixed(2)}</span>
            </div>
        </div>
    `;

    tableContainer.innerHTML = html;
}

async function filterStarProducts() {
    const category = document.getElementById('category-filter').value;
    const data = await window.getStarProducts(category || null);
    if (data) {
        renderStarProductsTable(data.products);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// VIEW: BULK DATA IMPORT
// ────────────────────────────────────────────────────────────────────────────
window.loadImportView = async function() {
    const container = document.getElementById('bi-import');
    
    const html = `
        <div class="bi-section">
            <h3>Importar Datos Masivos XLSX</h3>
            <p class="subtitle">Carga transacciones desde archivo Excel</p>
            
            <div class="import-container">
                <div class="import-upload">
                    <div class="upload-box" id="dropZone">
                        <i class="fas fa-cloud-upload-alt"></i>
                        <h4>Arrastra tu archivo aquí</h4>
                        <p>o haz clic para seleccionar</p>
                        <input 
                            type="file" 
                            id="importFile" 
                            accept=".xlsx,.xls,.csv" 
                            style="display: none;"
                        >
                    </div>
                    
                    <div id="importProgress" style="display: none;">
                        <div class="progress-bar">
                            <div class="progress-fill" id="progressFill"></div>
                        </div>
                        <p id="progressText">Importando...</p>
                    </div>
                    
                    <button id="importBtn" class="btn btn-primary" style="display: none;">
                        <i class="fas fa-upload"></i> Importar Archivo
                    </button>
                    
                    <div id="importResult"></div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    setupImportHandlers();
}

window.setupImportHandlers = function() {
    const dropZone = document.getElementById('dropZone');
    const importFile = document.getElementById('importFile');
    const importBtn = document.getElementById('importBtn');
    
    // Click in drop zone
    dropZone.addEventListener('click', () => importFile.click());
    
    // Select file
    importFile.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            const fileName = e.target.files[0].name;
            dropZone.innerHTML = `
                <i class="fas fa-file-excel" style="color: #059669;"></i>
                <h4>${fileName}</h4>
                <p style="font-size: 12px;">Archivo seleccionado</p>
            `;
            importBtn.style.display = 'block';
        }
    });
    
    // Drag and drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.backgroundColor = '#dbeafe';
        dropZone.style.borderColor = '#2563eb';
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.style.backgroundColor = '';
        dropZone.style.borderColor = '';
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.backgroundColor = '';
        dropZone.style.borderColor = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            importFile.files = files;
            const event = new Event('change', { bubbles: true });
            importFile.dispatchEvent(event);
        }
    });
    
    // Import
    importBtn.addEventListener('click', async () => {
        const file = importFile.files[0];
        if (!file) {
            showAlert('Selecciona un archivo', 'warning');
            return;
        }
        
        await window.performImport(file);
    });
}

window.performImport = async function(file) {
    const importBtn = document.getElementById('importBtn');
    const importProgress = document.getElementById('importProgress');
    const importResult = document.getElementById('importResult');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    importBtn.disabled = true;
    importBtn.style.opacity = '0.5';
    importProgress.style.display = 'block';
    
    try {
        // Simulate progress
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 30;
                progressFill.style.width = Math.min(progress, 90) + '%';
            }
        }, 300);
        
        const result = await window.importTransactionsXLSX(file);
        
        clearInterval(progressInterval);
        progressFill.style.width = '100%';
        
        if (result.success) {
            progressText.innerHTML = `Import completed successfully. ${result.data.inserted} transactions were loaded`;
            
            importResult.innerHTML = `
                <div class="success-message">
                    <h4>Datos importados correctamente</h4>
                    <p>Total de transacciones: <strong>${result.data.inserted}</strong></p>
                    <p style="font-size: 12px; color: #6b7280;">Los datos ya están disponibles en las vistas de análisis</p>
                </div>
            `;
            
            // Reload views after 2 seconds
            setTimeout(async () => {
                await window.loadSupplierAnalysisView();
                showAlert('Datos importados exitosamente', 'success');
            }, 2000);
            
        } else {
            progressText.innerHTML = `Import failed: ${result.message}`;
            importResult.innerHTML = `<div class="error-message">${result.error || result.message}</div>`;
        }
    } catch (error) {
        progressText.innerHTML = `Import error`;
        importResult.innerHTML = `<div class="error-message">${error.message}</div>`;
        showAlert('Error en la importación', 'error');
    } finally {
        importBtn.disabled = false;
        importBtn.style.opacity = '1';
    }
}

// ────────────────────────────────────────────────────────────────────────────
// VIEW MANAGER
// ────────────────────────────────────────────────────────────────────────────
window.openBIView = async function(viewType) {
    const container = document.getElementById('main-content');
    
    let html = `
        <div class="bi-container">
            <div class="bi-nav-tabs">
                <button class="tab-btn ${viewType === 'suppliers' ? 'active' : ''}" 
                        onclick="window.openBIView('suppliers')">
                    <i class="fas fa-truck"></i> Análisis Proveedores
                </button>
                <button class="tab-btn ${viewType === 'customers' ? 'active' : ''}" 
                        onclick="window.openBIView('customers')">
                    <i class="fas fa-user-chart"></i> Comportamiento Cliente
                </button>
                <button class="tab-btn ${viewType === 'products' ? 'active' : ''}" 
                        onclick="window.openBIView('products')">
                    <i class="fas fa-star"></i> Productos Estrella
                </button>
                <button class="tab-btn ${viewType === 'import' ? 'active' : ''}" 
                        onclick="window.openBIView('import')">
                    <i class="fas fa-cloud-upload-alt"></i> Importar Datos
                </button>
            </div>

            <div class="bi-content">
                <div id="bi-supplier-analysis"></div>
                <div id="bi-customer-behavior"></div>
                <div id="bi-star-products"></div>
                <div id="bi-import"></div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Load selected view
    switch(viewType) {
        case 'suppliers':
            document.getElementById('bi-customer-behavior').style.display = 'none';
            document.getElementById('bi-star-products').style.display = 'none';
            document.getElementById('bi-import').style.display = 'none';
            await window.loadSupplierAnalysisView();
            break;
        case 'customers':
            document.getElementById('bi-supplier-analysis').style.display = 'none';
            document.getElementById('bi-star-products').style.display = 'none';
            document.getElementById('bi-import').style.display = 'none';
            await window.loadCustomerBehaviorView();
            break;
        case 'products':
            document.getElementById('bi-supplier-analysis').style.display = 'none';
            document.getElementById('bi-customer-behavior').style.display = 'none';
            document.getElementById('bi-import').style.display = 'none';
            await window.loadStarProductsView();
            break;
        case 'import':
            document.getElementById('bi-supplier-analysis').style.display = 'none';
            document.getElementById('bi-customer-behavior').style.display = 'none';
            document.getElementById('bi-star-products').style.display = 'none';
            await window.loadImportView();
            break;
    }
}
