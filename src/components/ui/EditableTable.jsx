import React, { useState } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';
import Button from './Button';

const EditableTable = ({ columns, data, onDataChange, addButtonText = "Add Row" }) => {
    const [editingRow, setEditingRow] = useState(null);
    const [editData, setEditData] = useState({});

    const handleAdd = () => {
        const newRow = {};
        columns.forEach(col => {
            newRow[col.key] = col.type === 'number' ? 0 : '';
        });
        const newData = [...data, newRow];
        onDataChange(newData);
        setEditingRow(newData.length - 1);
        setEditData(newRow);
    };

    const handleEdit = (index) => {
        setEditingRow(index);
        setEditData({ ...data[index] });
    };

    const handleSave = (index) => {
        const newData = [...data];
        newData[index] = editData;
        onDataChange(newData);
        setEditingRow(null);
        setEditData({});
    };

    const handleCancel = () => {
        setEditingRow(null);
        setEditData({});
    };

    const handleDelete = (index) => {
        const newData = data.filter((_, i) => i !== index);
        onDataChange(newData);
        if (editingRow === index) {
            setEditingRow(null);
            setEditData({});
        }
    };

    const handleCellChange = (key, value) => {
        setEditData(prev => ({ ...prev, [key]: value }));
    };

    const renderCell = (row, col, rowIndex) => {
        const isEditing = editingRow === rowIndex;
        const value = isEditing ? (editData[col.key] ?? '') : (row[col.key] ?? '');

        if (isEditing && !col.readOnly) {
            if (col.type === 'select') {
                return (
                    <select
                        value={value}
                        onChange={(e) => handleCellChange(col.key, e.target.value)}
                        className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-primary/50 transition-colors"
                    >
                        {col.options?.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                );
            }
            return (
                <input
                    type={col.type || 'text'}
                    value={value}
                    onChange={(e) => handleCellChange(col.key, col.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
                    className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder={col.placeholder}
                    step={col.step}
                    min={col.min}
                />
            );
        }

        // Display mode
        if (col.type === 'number' && col.format === 'currency') {
            return `$${parseFloat(value || 0).toLocaleString()}`;
        }
        if (col.type === 'number') {
            return parseFloat(value || 0).toLocaleString();
        }
        return value || '-';
    };

    return (
        <div className="space-y-4">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-200">
                            {columns.map(col => (
                                <th key={col.key} className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {col.label}
                                </th>
                            ))}
                            <th className="text-right px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + 1} className="text-center py-8 text-gray-500">
                                    No data yet. Click "Add Row" to get started.
                                </td>
                            </tr>
                        ) : (
                            data.map((row, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                                >
                                    {columns.map(col => (
                                        <td key={col.key} className="px-3 py-3 text-sm text-gray-900">
                                            {renderCell(row, col, rowIndex)}
                                        </td>
                                    ))}
                                    <td className="px-3 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {editingRow === rowIndex ? (
                                                <>
                                                    <button
                                                        onClick={() => handleSave(rowIndex)}
                                                        className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                                        title="Save"
                                                    >
                                                        <Save size={14} />
                                                    </button>
                                                    <button
                                                        onClick={handleCancel}
                                                        className="p-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
                                                        title="Cancel"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => handleEdit(rowIndex)}
                                                        className="px-2 py-1 text-xs rounded-lg bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(rowIndex)}
                                                        className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <div className="flex justify-start">
                <Button
                    onClick={handleAdd}
                    variant="secondary"
                    className="text-sm"
                >
                    <Plus size={16} />
                    {addButtonText}
                </Button>
            </div>
        </div>
    );
};

export default EditableTable;
