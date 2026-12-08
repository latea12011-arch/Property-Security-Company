-- Restore employee saves when the insurance withdrawal date field is present in the ERP form.
-- Safe to reapply; preserves all existing employee and banking data.
alter table public.employees
  add column if not exists labor_health_insurance_withdraw_date date;

comment on column public.employees.labor_health_insurance_withdraw_date
  is '勞健保退保日期';

notify pgrst, 'reload schema';
