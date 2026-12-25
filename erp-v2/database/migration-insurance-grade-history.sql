-- Preserve insurance selections by effective date; existing payroll records are untouched.
begin;
create table if not exists public.employee_insurance_grade_history (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  effective_date date not null,
  labor_insured_salary integer not null check (labor_insured_salary >= 0),
  health_insured_salary integer not null check (health_insured_salary >= 0),
  health_dependents smallint not null default 0 check (health_dependents between 0 and 3),
  employment_insurance boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, effective_date)
);

alter table public.employee_insurance_grade_history enable row level security;
grant select, insert, update on public.employee_insurance_grade_history to authenticated;
drop policy if exists insurance_grade_read on public.employee_insurance_grade_history;
create policy insurance_grade_read on public.employee_insurance_grade_history for select to authenticated
using (public.has_feature_permission('employees') or public.has_feature_permission('payrollProfiles') or public.has_feature_permission('payroll'));
drop policy if exists insurance_grade_insert on public.employee_insurance_grade_history;
create policy insurance_grade_insert on public.employee_insurance_grade_history for insert to authenticated
with check (public.has_feature_permission('employees') or public.has_feature_permission('payrollProfiles'));
drop policy if exists insurance_grade_update on public.employee_insurance_grade_history;
create policy insurance_grade_update on public.employee_insurance_grade_history for update to authenticated
using (public.has_feature_permission('employees') or public.has_feature_permission('payrollProfiles'))
with check (public.has_feature_permission('employees') or public.has_feature_permission('payrollProfiles'));

-- Keep explicit zero insurance amounts: the prior trigger treated zero as
-- missing and substituted today's profile, even for historical payrolls.
-- Preserve all other deployed calculation logic and fail safely if it differs.
do $$
declare original text; modified text;
begin
  select pg_get_functiondef('public.calculate_payroll_record()'::regprocedure) into original;
  modified := regexp_replace(original,
    'if[[:space:]]+new\.labor_insurance[[:space:]]*=[[:space:]]*0[[:space:]]+then[[:space:]]+new\.labor_insurance[[:space:]]*:?=[[:space:]]*p\.labor_insurance;[[:space:]]*end[[:space:]]+if;', '', 'gi');
  if modified = original then raise exception '勞保觸發程序與預期不同；未套用更新'; end if;
  original := modified;
  modified := regexp_replace(original,
    'if[[:space:]]+new\.health_insurance[[:space:]]*=[[:space:]]*0[[:space:]]+then[[:space:]]+new\.health_insurance[[:space:]]*:?=[[:space:]]*p\.health_insurance;[[:space:]]*end[[:space:]]+if;', '', 'gi');
  if modified = original then raise exception '健保觸發程序與預期不同；未套用更新'; end if;
  execute modified;
end $$;

notify pgrst, 'reload schema';
commit;
