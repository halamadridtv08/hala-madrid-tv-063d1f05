import React from 'react';
import { CaptainMark, PlayerMatchPortrait } from './PlayerMatchPortrait';

interface PlayerOnFieldProps {
  player: {
    id?: string;
    player_name: string;
    player_position: string;
    jersey_number: number;
    player_image_url?: string;
    player_rating?: number;
    is_captain?: boolean;
  };
  style: React.CSSProperties;
}

export const PlayerOnField: React.FC<PlayerOnFieldProps> = ({ player, style }) => (
  <div className="absolute -translate-x-1/2 -translate-y-1/2" style={style}>
    <PlayerMatchPortrait name={player.player_name} image={player.player_image_url} number={player.jersey_number} rating={player.player_rating || 0} best={false} goals={0} assists={0} cards={[]} />
    <p title={player.player_name} className="mx-auto mt-2 w-14 break-words text-center text-[10px] font-semibold leading-tight">
      {player.is_captain && <CaptainMark />}<span className="mr-1 text-muted-foreground">{player.jersey_number}</span>{player.player_name.split(' ').pop()}
    </p>
  </div>
);
