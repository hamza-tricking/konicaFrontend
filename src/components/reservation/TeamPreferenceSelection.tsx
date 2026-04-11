'use client';

interface TeamPreferenceProps {
  selectedTeam: 'females' | 'males' | 'any' | '';
  onTeamChange: (team: 'females' | 'males' | 'any') => void;
}

export const TeamPreferenceSelection: React.FC<TeamPreferenceProps> = ({
  selectedTeam,
  onTeamChange
}) => {
  const teams = [
    {
      id: 'females',
      name: 'فريق نسائي',
      description: 'يفضل فريق نسائي لتغطية التصوير',
      icon: '👩'
    },
    {
      id: 'males',
      name: 'فريق رجالي',
      description: 'يفضل فريق رجالي لتغطية التصوير',
      icon: '👨'
    },
    {
      id: 'any',
      name: 'لا يهم',
      description: 'لا يهم نوع الفريق',
      icon: '👥'
    }
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">تفضيل الفريق</h2>
      <p className="text-gray-600 mb-6">
        اختر تفضيلك لنوع الفريق الذي سيقوم بتغطية حفل الزفاف
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {teams.map((team) => (
          <div
            key={team.id}
            onClick={() => onTeamChange(team.id as 'females' | 'males' | 'any')}
            className={`p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedTeam === team.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="text-center">
              <div className="text-4xl mb-3">{team.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{team.name}</h3>
              <p className="text-sm text-gray-600">{team.description}</p>
              {selectedTeam === team.id && (
                <div className="mt-3 text-blue-600 font-medium">
                  ✓ تم الاختيار
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
