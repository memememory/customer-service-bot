import IconTrash from '@/assets/icons/trash.svg';

const DeleteButton = ({ onClick }: { onClick?: (e: React.MouseEvent) => void }) => {
    return (
        <div
            className="flex items-center justify-center w-6 h-6 fill-gray-550 rounded cursor-pointer hover:bg-red-100 hover:fill-red-600 transition-all ease-out duration-300"
            onClick={onClick}
        >
            <IconTrash />
        </div>
    );
};

export default DeleteButton;
