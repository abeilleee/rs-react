import { Button } from '@/components/Button';
import type { SavedLocation, Units, Weather } from '@/types';
import { capitalize } from '@/utils/capitalize';
import s from './WeatherCard.module.css';

export interface WeatherCardProps {
  city: string;
  data: Weather;
  units: Units;
  latitude: number;
  longitude: number;
  onSave: (payload: Omit<SavedLocation, 'status' | 'id' | 'error'>) => void;
}

export const WeatherCard = ({
  city,
  data,
  units,
  latitude,
  longitude,
  onSave,
}: WeatherCardProps) => {
  const {
    temp,
    description,
    relative_humidity_2m,
    cloud_cover,
    apparent_temperature,
    uv_index,
    temp_units,
  } = data;

  const rows = [
    { label: 'Temp', value: `${temp} ${temp_units}` },
    { label: 'Feels like', value: `${apparent_temperature} ${temp_units}` },
    { label: 'Description', value: description },
    {
      label: 'Humidity',
      value: relative_humidity_2m === null ? '—' : `${relative_humidity_2m}%`,
    },
    {
      label: 'Cloud cover',
      value: cloud_cover === null ? '—' : `${cloud_cover}%`,
    },
    { label: 'Uv index', value: uv_index },
  ];

  return (
    <div className={`card ${s.container} `}>
      <p className={s.city}>{capitalize(city)}</p>
      <dl className={s.list}>
        {rows.map(({ label, value }) => (
          <div key={label} className={s.row}>
            <dt className={s.label}>{label}</dt>
            <dd className={s.value}>{value}</dd>
          </div>
        ))}
      </dl>

      <Button
        onClick={() =>
          onSave({
            name: city,
            units,
            weather: data,
            latitude,
            longitude,
          })
        }
      >
        Save
      </Button>
    </div>
  );
};
