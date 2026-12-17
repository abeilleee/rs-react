import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/Button';
import { UnitsSelector } from '@/components/UnitsSelector';
import type { SearchParams } from '@/hooks/useLocationWeather';
import type { Units } from '@/types';
import s from './SearchBar.module.css';

interface Props {
  onSearch: (params: SearchParams) => void;
}

export const SearchBar = ({ onSearch }: Props) => {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch({ location: query.trim(), units });
  };

  return (
    <form className={s.form} onSubmit={handleSubmit}>
      <div className={s.row}>
        <input
          className={`${s.input} card`}
          type="search"
          onChange={(e) => setQuery(e.target.value)}
          value={query}
          placeholder="Location"
        />
        <Button type="submit" disabled={!query.trim()}>
          Search
        </Button>
      </div>
      <UnitsSelector value={units} onChange={setUnits} />
    </form>
  );
};
