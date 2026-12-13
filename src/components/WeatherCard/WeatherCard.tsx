import { Button } from '@/components/Button';
import s from './WeatherCard.module.css';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

export interface WeatherCardData {
  temp: number;
  description: string;
  temp_units: string;
  apparent_temperature: number;
  uv_index: number;
  relative_humidity_2m: number | null;
  cloud_cover: number | null;
  latitude: number;
  longitude: number;
  code: number;
  fetchedAt: number;
}

interface WeatherCardProps {
  city: string;
  data: WeatherCardData;
}

export const WeatherCard = ({ city, data }: WeatherCardProps) => {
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

      <Button>Save</Button>
    </div>
  );
};
