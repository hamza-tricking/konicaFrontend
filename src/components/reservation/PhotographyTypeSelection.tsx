'use client';

interface TypePhotographie {
  _id: string;
  name: string;
  description: string;
  photo?: string;
}

interface PhotographyTypeSelectionProps {
  photographyTypes: TypePhotographie[];
  selectedTypes: string[];
  onTypeToggle: (typeId: string) => void;
}

export const PhotographyTypeSelection: React.FC<PhotographyTypeSelectionProps> = ({
  photographyTypes,
  selectedTypes,
  onTypeToggle
}) => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">اختر نوع التصوير</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {photographyTypes.map((type) => (
          <div
            key={type._id}
            onClick={() => onTypeToggle(type._id)}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              selectedTypes.includes(type._id)
                ? 'border-blue-900 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <h3 className="font-bold text-lg mb-2">{type.name}</h3>
            <p className="text-gray-600">{type.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
