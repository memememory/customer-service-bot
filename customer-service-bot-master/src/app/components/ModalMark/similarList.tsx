// 新建文件夹/2.txt
import React, { useState, useEffect } from 'react';
import { Input, Button } from '@arco-design/web-react';
import { IconDelete } from '@arco-design/web-react/icon';
import Edit from '@/assets/icons/edit.svg';

// 定义数据项的类型
type Item = {
    value: string;
    status: boolean;
};

// 定义 InputList 组件的 props 类型
type InputListProps = {
    onDataChange: (items: Item[]) => void;
    initialItems?: string[];
};

// 提取默认数据
const defaultItem: Item = {
    value: '',
    status: false,
};

const InputList: React.FC<InputListProps> = ({ onDataChange, initialItems = [] }) => {
    const initialData = initialItems.map((value) => ({
        value,
        status: false,
    }));
    const [items, setItems] = useState<Item[]>(initialData.length > 0 ? initialData : []);

    // 监听 initialItems 的变化
    useEffect(() => {
        const newInitialData = initialItems.map((value) => ({
            value,
            status: false,
        }));
        setItems(newInitialData);
        onDataChange(newInitialData);
    }, [initialItems]);
    // 组件挂载时调用 onDataChange 传递初始数据
    useEffect(() => {
        onDataChange(items);
    }, []);
    const handleInputChange = (index: number, val: any) => {
        const newItems = [...items];
        newItems[index].value = val;
        setItems(newItems);
    };
    const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            const newItems = [...items];
            newItems[index].status = false;
            setItems(newItems);
            onDataChange(newItems);
        }
    };
    const handleDelete = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
        onDataChange(newItems);
    };

    const handleEdit = (index: number) => {
        const newItems = [...items];
        newItems[index].status = !newItems[index].status;
        setItems(newItems);
    };

    // 添加新数据的函数
    const handleAdd = () => {
        const newItem = { ...defaultItem, status: true }; // 设置新添加的数据的 status 为 true
        const newItems = [...items, newItem];
        setItems(newItems);
    };

    return (
        <div>
            {items.map((item, index) => (
                <div key={index} className="flex items-center mb-3 ">
                    {item.status ? (
                        <Input
                            value={item.value}
                            onChange={(val) => handleInputChange(index, val)}
                            onKeyDown={(event) => handleKeyDown(index, event)}
                            className="ml-3 mr-3 flex-1"
                        />
                    ) : (
                        <span className="ml-3 mr-3 flex-1">{item.value}</span>
                    )}
                    <IconDelete style={{ fontSize: 14, color: '#93A3BC' }} className=" cursor-pointer" onClick={() => handleDelete(index)} />
                    <Edit className="ml-3 cursor-pointer" onClick={() => handleEdit(index)} />
                </div>
            ))}
            <Button className="w-full mt-3" onClick={handleAdd}>
                添加数据
            </Button>
        </div>
    );
};

export default InputList;
