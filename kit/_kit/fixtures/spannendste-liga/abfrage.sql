-- Spannendste Liga: Anteil der Begegnungen, die mit EINEM gedrehten Spiel anders ausgehen (4:4, 5:3, 4:3).
-- Athena matches_v3_ice (ueber Grafana), Erwachsene, nur vollstaendige Begegnungen (7 oder 8 Spiele), Ligen ab 20 Begegnungen.
-- Doppelte Begegnungen raus (29.12.2026: 68 in 14 Ligen): gleiche Vereine, Spieler und Satzergebnisse, auch gespiegelt oder unter anderem Datum.
-- Gegenprobe beim Sieger: 8 Teams = 28 Begegnungen je Halbserie. teilweise/zuviel > 0 heisst: Begegnungen einzeln ansehen.
with b as (select federation,leagueid,hometeam,awayteam,date,discipline,winner,coalesce(walkover,false) wo,
 coalesce(player1id,'')||'/'||coalesce(player2id,'') s1, coalesce(player3id,'')||'/'||coalesce(player4id,'') s2,
 filter(split(trim(result),' '),x->x<>'') r
 from matches_v3_ice where type='LEAGUE' and date between date '2026-08-01' and current_date and winner in ('HOME','AWAY')
 and not regexp_like(leagueid,'(?i)\bU ?[0-9]{1,2}|jugend|schüler|schueler|mini|junior')),
k as (select *, least(hometeam,awayteam)||'|'||greatest(hometeam,awayteam) paar, least(s1,s2)||'|'||greatest(s1,s2) spieler,
 array_join(case when s1<=s2 then r else transform(r,x->split_part(x,'-',2)||'-'||split_part(x,'-',1)) end,' ') nr from b),
d as (select *, row_number() over (partition by federation,leagueid,paar,discipline,spieler,nr,case when wo then cast(date as varchar) else '' end order by date,hometeam) rn from k),
t as (select federation,leagueid,hometeam,awayteam,date,count_if(rn=1) n,count_if(rn=1 and winner='HOME') h from d group by 1,2,3,4,5)
select federation,leagueid,count_if(n between 7 and 8) beg,count_if(n between 7 and 8 and abs(2*h-n)<=2) knapp,
 count_if(n between 7 and 8 and abs(2*h-n)<=2)*1.0/count_if(n between 7 and 8) quote,count_if(n between 1 and 6) teilweise,count_if(n>8) zuviel
from t group by 1,2 having count_if(n between 7 and 8)>=20 order by quote desc
