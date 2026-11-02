-- 案場管理：物業／保全合約價與含稅狀態
alter table public.sites
  add column if not exists property_contract_price numeric(14,2),
  add column if not exists security_contract_price numeric(14,2),
  add column if not exists contract_tax_mode text not null default 'tax_included';

alter table public.sites drop constraint if exists sites_property_contract_price_check;
alter table public.sites add constraint sites_property_contract_price_check
check (property_contract_price is null or property_contract_price >= 0);

alter table public.sites drop constraint if exists sites_security_contract_price_check;
alter table public.sites add constraint sites_security_contract_price_check
check (security_contract_price is null or security_contract_price >= 0);

alter table public.sites drop constraint if exists sites_contract_tax_mode_check;
alter table public.sites add constraint sites_contract_tax_mode_check
check (contract_tax_mode in ('tax_included','tax_excluded'));

comment on column public.sites.property_contract_price is '物業管理合約價';
comment on column public.sites.security_contract_price is '保全服務合約價';
comment on column public.sites.contract_tax_mode is '合約價格稅別：tax_included 含稅、tax_excluded 未含稅';

notify pgrst,'reload schema';
select 'site contract pricing installed' as status;
