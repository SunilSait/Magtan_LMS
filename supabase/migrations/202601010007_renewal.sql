-- The gateway must verify the subscription and captured payment with Razorpay first.
create function public.renewal(op text,sid text,actor uuid default null,oid uuid default null,plan_id text default null,
 provider_order text default null,pay_id text default null,amount_paid int default null,until_ts timestamptz default null,event_id text default null)
returns jsonb language plpgsql security definer set search_path=app,pg_temp as $$
declare m mandates; target uuid;
begin
 if op='register' then
 insert into mandates(id,student,plan,initial_order)
 select sid,actor,plan_id,oid from orders o join order_items i on i.order_id=o.id where o.id=oid and o.student=actor and i.product=plan_id and i.days is not null and o.status='pending';
 if not found then raise exception 'Invalid order';end if;
 return 'true';
 end if;
 select * into strict m from mandates where id=sid for update;
 if actor is not null and m.student<>actor then raise exception 'Not your subscription';end if;
 if op='info' then return to_jsonb(m);end if;
 if op in ('cancelled','halted','completed','cancelling','authenticated') then
 update mandates set state=op where id=sid and state not in ('cancelled','completed') and (op<>'authenticated' or state='created');
 return 'true';
 end if;
 if op<>'charge' or until_ts is null or until_ts<=now() or provider_order is null then raise exception 'Invalid billing period';end if;
 if exists(select from payments where id=pay_id) then return 'false';end if;
 select id into target from orders where id=m.initial_order and status='pending' for update;
 if not found then
 insert into orders(student,amount) select student,amount from orders where id=m.initial_order returning id into target;
 insert into order_items(order_id,product,title,amount,courses,days) select target,product,title,amount,courses,days from order_items where order_id=m.initial_order;
 end if;
 update orders set provider_id=provider_order where id=target;
 if not public.settle(target,provider_order,pay_id,amount_paid,event_id) then raise exception 'Duplicate billing event';end if;
 update subscriptions set expires=until_ts where order_id=target;
 update mandates set state='active' where id=sid and state not in ('cancelling','cancelled','completed');
 return 'true';
end $$;
revoke all on function public.renewal from public,anon,authenticated;
grant execute on function public.renewal to service_role;

create function public.refund_order(pay_id text) returns uuid stable language sql security definer set search_path=app,pg_temp as $$
 select order_id from payments where id=pay_id
$$;
revoke all on function public.refund_order from public,anon,authenticated;
grant execute on function public.refund_order to service_role;
