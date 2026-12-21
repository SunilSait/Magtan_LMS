-- No browser grants. Only the payment function may call this after provider verification.
create function public.settle(oid uuid,provider text,payment text,paise integer,event_id text,refund_id text default null)
returns boolean language plpgsql security definer set search_path=app,pg_temp as $$
declare o orders; period int;
begin
 select * into strict o from orders where id=oid and provider_id=provider for update;
 if o.amount*100<>paise or paise is null or payment is null then raise exception 'Payment mismatch';end if;
 insert into webhook_events(id) values(event_id) on conflict do nothing;
 if not found then return false;end if;
 if refund_id is not null then
 if o.status='refunded' then return false;end if;
 if not exists(select from payments where id=payment and order_id=oid) then raise exception 'Unknown payment';end if;
 insert into refunds(id,payment,amount) values(refund_id,payment,o.amount);
 update orders set status='refunded' where id=oid;
 delete from subscriptions where order_id=oid;
 delete from enrolments where order_id=oid;
 return true;
 end if;
 if o.status='paid' or o.status='refunded' then return false;end if;
 if o.status<>'pending' then raise exception 'Invalid order state';end if;
 insert into payments(id,order_id,amount) values(payment,oid,o.amount);
 update orders set status='paid' where id=oid;
 insert into enrolments(student,course,order_id) select distinct o.student,unnest(courses),oid from order_items where order_id=oid;
 select sum(days) into period from order_items where order_id=oid;
 if period>0 then
 perform 1 from profiles where id=o.student for update;
 insert into subscriptions(order_id,student,expires) select oid,o.student,greatest(now(),max(expires))+make_interval(days=>period) from subscriptions where student=o.student;
 end if;
 if o.coupon is not null then insert into coupon_redemptions(code,student,order_id) values(o.coupon,o.student,oid) on conflict do nothing;end if;
 delete from cart_items where id=o.student and product in(select product from order_items where order_id=oid);
 insert into receipts(order_id) values(oid);
 insert into notifications(student,body) values(o.student,'Payment received. Order '||oid);
 return true;
end $$;
create function public.payment_info(oid uuid,actor uuid,provider text default null,refund boolean default false,ma boolean default false) returns jsonb language plpgsql security definer set search_path=app,pg_temp as $$
begin
 if refund and not (ma and exists(select from user_roles where id=actor and role='admin')) then raise exception 'Admin required';end if;
 if provider is not null then update orders set provider_id=provider where id=oid and student=actor and provider_id is null;end if;
 return (select jsonb_build_object('provider',o.provider_id,'payment',p.id,'email',a.email,'amount',o.amount,'status',o.status) from orders o left join payments p on p.order_id=o.id join auth.users a on a.id=o.student where o.id=oid and (o.student=actor or refund or actor is null));
end $$;
revoke all on function public.settle,public.payment_info from public,anon,authenticated;
grant execute on function public.settle,public.payment_info to service_role;
