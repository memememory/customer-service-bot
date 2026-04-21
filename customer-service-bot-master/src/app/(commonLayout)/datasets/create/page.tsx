import PageContent from '@/app/components/CommonLayout/PageContent';
import DatasetCreateForm from '../../../components/Datasets/CreateForm';

const DatasetCard = () => {
    return (
        <PageContent className="px-6 pt-6 min-h-full overflow-y-auto">
            <DatasetCreateForm />
        </PageContent>
    );
};

export default DatasetCard;
