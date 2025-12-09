import React, { useEffect, useRef } from 'react';
import { Copy, ClipboardPaste, Trash2 } from 'lucide-react';

interface ContextMenuProps {
    x: number;
    y: number;
    onClose: () => void;
    onCopy: () => void;
    onPaste: () => void;
    onClear: () => void;
    canPaste: boolean;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, onCopy, onPaste, onClear, canPaste }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    // Adjust position if it goes off screen (basic implementation)
    const style = {
        top: y,
        left: x,
    };

    return (
        <div
            ref={menuRef}
            className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-1 w-48"
            style={style}
        >
            <button
                onClick={() => { onCopy(); onClose(); }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
                <Copy className="w-4 h-4" />
                Copy Allocations
            </button>
            <button
                onClick={() => { onPaste(); onClose(); }}
                disabled={!canPaste}
                className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 ${canPaste ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300 cursor-not-allowed'
                    }`}
            >
                <ClipboardPaste className="w-4 h-4" />
                Paste Allocations
            </button>
            <div className="border-t border-gray-100 my-1"></div>
            <button
                onClick={() => { onClear(); onClose(); }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
                <Trash2 className="w-4 h-4" />
                Clear Cell
            </button>
        </div>
    );
};

export default ContextMenu;
