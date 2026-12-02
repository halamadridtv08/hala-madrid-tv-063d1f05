ALTER POLICY "Users can create order items" ON public.shop_order_items WITH CHECK (EXISTS(SELECT 1 FROM public.shop_orders o WHERE o.id=shop_order_items.order_id AND o.user_id=auth.uid() AND o.payment_status='unpaid' AND o.payment_intent_id IS NULL));
CREATE OR REPLACE FUNCTION public.enforce_checkout_item_snapshot() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$ DECLARE v_order public.shop_orders%ROWTYPE; BEGIN
 IF auth.role() IS NULL OR auth.role()='service_role' OR public.has_role(auth.uid(),'admin') THEN RETURN NEW; END IF;
 SELECT * INTO v_order FROM public.shop_orders WHERE id=NEW.order_id FOR UPDATE;
 IF NOT FOUND OR v_order.user_id IS DISTINCT FROM auth.uid() OR v_order.payment_status IS DISTINCT FROM 'unpaid' OR v_order.payment_intent_id IS NOT NULL THEN RAISE EXCEPTION 'Order items are locked for checkout'; END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.enforce_checkout_item_snapshot() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_checkout_item_snapshot() TO service_role;
CREATE TRIGGER enforce_checkout_item_snapshot BEFORE INSERT ON public.shop_order_items FOR EACH ROW EXECUTE FUNCTION public.enforce_checkout_item_snapshot();