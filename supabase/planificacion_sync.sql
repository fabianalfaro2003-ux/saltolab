-- La planificación del entrenador (kind 'cfg', desde la v208) y las clases enviadas a los atletas (plan.cr)
-- no cabían en items: 'cfg' no estaba en la lista de tipos y cada fila tenía un tope de 20 KB.
alter table public.items drop constraint items_kind_check;
alter table public.items add constraint items_kind_check check (kind = any (array['athlete','jump','sprint','body','session','wellness','goal','test','injury','plan','routine','rm','event','note','att','food','water','mplan','group','seg','kudo','cmt','chal','post','cfg']));
alter table public.items drop constraint items_data_check;
alter table public.items add constraint items_data_check check (data is null or octet_length(data::text) <= case kind when 'cfg' then 250000 when 'plan' then 80000 else 20000 end);
