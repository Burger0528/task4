const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');

function parseCsv(filePath) {
    return new Promise((resolve, reject) => {
        const rows = [];

        fs.createReadStream(filePath)
            .pipe(csv({ separator: [',', '\t', ';'] }))
            .on('data', (data) => rows.push(data))
            .on('end', () => resolve(rows))
            .on('error', (error) => reject(error));
    });
}

function parseExcel(filePath) {
    const workbook = XLSX.readFile(filePath);
    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
        return [];
    }

    return XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
        defval: ''
    });
}

async function parseUploadedFile(file) {
    const fileName = file?.originalname || file?.path || '';
    const extension = path.extname(fileName).toLowerCase();

    if (extension === '.csv') {
        return parseCsv(file.path);
    }

    if (extension === '.xls' || extension === '.xlsx') {
        return parseExcel(file.path);
    }

    throw new Error('Formato no soportado. Usa CSV, XLS o XLSX.');
}

module.exports = {
    parseUploadedFile
};
