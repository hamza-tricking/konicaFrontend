'use client';

import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

interface TeamPreferenceProps {
  lang?: ReservationLang;
  selectedTeam: 'females' | 'males' | 'any' | '';
  onTeamChange: (team: 'females' | 'males' | 'any') => void;
}

export const TeamPreferenceSelection: React.FC<TeamPreferenceProps> = ({
  lang = 'fr',
  selectedTeam,
  onTeamChange,
}) => {
  const t = getReservationT(lang).team;

  const teams = [
    {
      id: 'females' as const,
      name: t.females,
      description: t.femalesDesc,
      icon: '👩',
    },
    {
      id: 'males' as const,
      name: t.males,
      description: t.malesDesc,
      icon: '👨',
    },
    {
      id: 'any' as const,
      name: t.any,
      description: t.anyDesc,
      icon: '👥',
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>
      <p className="text-gray-600 mb-6">{t.subtitle}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {teams.map((team) => (
          <div
            key={team.id}
            onClick={() => onTeamChange(team.id)}
            className={`p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedTeam === team.id
                ? 'border-red-600 bg-red-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="text-center">
              <div className="text-4xl mb-3">{team.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{team.name}</h3>
              <p className="text-sm text-gray-600">{team.description}</p>
              {selectedTeam === team.id && (
                <div className="mt-3 text-red-700 font-medium">{t.selected}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
