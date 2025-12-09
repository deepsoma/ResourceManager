import React, { useRef, useState } from 'react';
import { Download, Upload, AlertTriangle, Trash2 } from 'lucide-react';
import { useRMS } from '../context/RMSContext';

const DataSettings: React.FC = () => {
    const { exportData, importData, resetData } = useRMS();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importError, setImportError] = useState<string | null>(null);
    const [importSuccess, setImportSuccess] = useState<boolean>(false);

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setImportError(null);
            setImportSuccess(false);
            await importData(file);
            setImportSuccess(true);
            // Reset file input
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err) {
            setImportError((err as Error).message);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h2>
                <p className="text-gray-600 mb-6">
                    Manage your application data. You can export your current data to a JSON file for backup or transfer,
                    and import data from a previously exported file.
                </p>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="border border-gray-200 rounded-lg p-6 flex flex-col items-center text-center hover:bg-gray-50 transition-colors">
                        <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4">
                            <Download className="w-6 h-6" />
                        </div>
                        <h3 className="font-medium text-gray-900 mb-2">Export Data</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            Download a backup of all employees, projects, and allocations.
                        </p>
                        <button
                            onClick={exportData}
                            className="mt-auto px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
                            Export JSON
                        </button>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-6 flex flex-col items-center text-center hover:bg-gray-50 transition-colors">
                        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                            <Upload className="w-6 h-6" />
                        </div>
                        <h3 className="font-medium text-gray-900 mb-2">Import Data</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            Restore data from a backup file. This will replace current data.
                        </p>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".json"
                            className="hidden"
                        />
                        <button
                            onClick={handleImportClick}
                            className="mt-auto px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <Upload className="w-4 h-4" />
                            Import JSON
                        </button>
                    </div>
                </div>

                {importError && (
                    <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-md flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        <span>Error importing data: {importError}</span>
                    </div>
                )}

                {importSuccess && (
                    <div className="mt-4 p-4 bg-green-50 text-green-700 rounded-md flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        <span>Data imported successfully!</span>
                    </div>
                )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-red-200">
                <h2 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h2>
                <p className="text-gray-600 mb-6">
                    Irreversible actions. Please be certain.
                </p>
                <button
                    onClick={resetData}
                    className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-md hover:bg-red-100 transition-colors flex items-center gap-2"
                >
                    <Trash2 className="w-4 h-4" />
                    Clear All Data
                </button>
            </div>
        </div>
    );
};

export default DataSettings;
