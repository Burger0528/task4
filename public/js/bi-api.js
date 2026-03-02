/**
 * API BI - Funciones para consultas de Business Intelligence
 */

window.API_BASE = window.API_BASE || '/api/bi';

/**
 * Obtener análisis de proveedores
 */
window.getSupplierAnalysis = async function() {
    try {
        const response = await fetch(`${window.API_BASE}/suppliers-analysis`);
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error al obtener análisis de proveedores:', error);
        return [];
    }
}

/**
 * Obtener historial de cliente
 */
window.getCustomerBehavior = async function(customerId) {
    try {
        const response = await fetch(`${window.API_BASE}/customer-behavior/${customerId}`);
        const result = await response.json();
        return result.success ? result.data : null;
    } catch (error) {
        console.error('Error al obtener historial del cliente:', error);
        return null;
    }
}

/**
 * Obtener productos estrella por categoría
 */
window.getStarProducts = async function(category = null) {
    try {
        const url = category 
            ? `${window.API_BASE}/star-products?category=${encodeURIComponent(category)}`
            : `${window.API_BASE}/star-products`;
        
        const response = await fetch(url);
        const result = await response.json();
        return result.success ? result.data : null;
    } catch (error) {
        console.error('Error al obtener productos estrella:', error);
        return null;
    }
}

/**
 * Obtener resumen del dashboard
 */
window.getDashboardSummary = async function() {
    try {
        const response = await fetch(`${window.API_BASE}/dashboard-summary`);
        const result = await response.json();
        return result.success ? result.data : null;
    } catch (error) {
        console.error('Error al obtener resumen del dashboard:', error);
        return null;
    }
}

/**
 * Crear una nueva transacción
 */
window.addTransaction = async function(transactionData) {
    try {
        const response = await fetch(`${window.API_BASE}/transaction`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transactionData)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error al crear transacción:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Importar transacciones desde XLSX
 */
window.importTransactionsXLSX = async function(file) {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/import/import-transactions', {
            method: 'POST',
            body: formData
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error al importar archivo:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Obtener mapeo de campos para importación
 */
window.getImportFieldsMapping = async function() {
    try {
        const response = await fetch('/api/import/import-fields-mapping');
        const result = await response.json();
        return result.success ? result.data : null;
    } catch (error) {
        console.error('Error al obtener mapeo de campos:', error);
        return null;
    }
}
