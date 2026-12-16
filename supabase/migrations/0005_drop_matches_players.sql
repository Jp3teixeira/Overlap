-- Foco do produto: biblioteca de exercícios + planeamento de treinos.
-- Sai o registo de jogos, o plantel e as observações (dados de menores deixam de existir na app).
-- FAZER BACKUP ANTES DE APLICAR: apaga os dados destas tabelas de forma definitiva.
-- As fotos dos jogadores no Storage ({team_id}/players/...) não saem por SQL: apagar no dashboard.

drop table if exists public.player_observations;
drop table if exists public.matches;
drop table if exists public.players;

drop type if exists public.player_position;
drop type if exists public.dominant_foot;
drop type if exists public.match_kind;
drop type if exists public.match_venue;
