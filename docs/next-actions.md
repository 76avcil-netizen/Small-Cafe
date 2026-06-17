# Next Actions

Last updated: 2026-06-17

This list separates required work from recommended improvements. Follow it top to bottom unless a production incident changes the order.

## P0 - Must Do Before Push / Release

1. Push the cleaned local commits.
   - Current local branch is ahead of `origin/main` by 4 commits.
   - Run `git push origin main` after one final review.

2. Apply and verify Supabase setup scripts on the target project.
   - Run `supabase/new_project_setup.sql` for a fresh project, or the targeted helper scripts for an existing project.
   - Run `supabase/rename_operator_to_platform_operator.sql` if old `operator`, `owner`, or `admin` role values exist.
   - Run `supabase/add_consumable_items_table.sql` if `public.consumable_items` is missing.
   - Use `supabase/check_user_profile_role.sql` to verify each login email maps to the expected profile role and restaurant.

3. Test the complete real Supabase order flow.
   - Create a new order.
   - Move it through `new -> preparing -> ready -> delivered`.
   - Mark payment as cash, card, and online in separate checks.
   - Cancel an order and verify it does not count as revenue.

4. Verify status changes across the app.
   - Dashboard metrics.
   - Orders screen.
   - Delivery screen.
   - Accounting screen.
   - Reports screen.

5. Verify role-specific real users.
   - `restaurant_owner`
   - `restaurant_manager`
   - `cashier`
   - `staff`
   - `kitchen`
   - `courier`
   - `platform_operator`

6. Run release checks immediately before deployment.
   - `npm test`
   - `npm run build`
   - `npm audit --audit-level=high`
   - Manual smoke check in browser.

## P1 - Should Do Next

1. Add clearer success and loading feedback for order actions.
   - Creating an order.
   - Updating order status.
   - Updating payment status.
   - Cancelling an order.

2. Add browser smoke tests for the critical flow.
   - Login.
   - Create order.
   - Update status.
   - Mark payment.
   - Check accounting/report totals.

3. Build a safer platform user-linking workflow.
   - Guide operator through Auth user creation.
   - Link profile to restaurant.
   - Choose role.
   - Show clear validation when email, role, or restaurant slug is wrong.

4. Connect platform operator actions to real persistence.
   - Support note save.
   - Integration test request.
   - Webhook retry queue.
   - Alert reviewing/resolved state.

5. Add audit log writes for platform actions.
   - User/profile changes.
   - Integration changes.
   - Webhook retry requests.
   - Support notes.

## P2 - Recommended Product Hardening

1. Expand test coverage.
   - New order modal validation.
   - Supabase service failure paths.
   - Permission-protected route behavior.
   - Accounting date and amount validation.

2. Improve restaurant setup ergonomics.
   - Seed/demo restaurant creation flow.
   - Guided first admin/profile link.
   - Clear setup checklist inside docs or app.

3. Improve consumable stock workflows.
   - Low stock alerts.
   - Expiry warnings.
   - Stock adjustment history.
   - Better reporting for complimentary stock cost.

4. Finish integration account management.
   - Provider selection.
   - Status management.
   - Credential reference display without exposing secrets.
   - Webhook event filters.

5. Production readiness pass.
   - HTTPS and domain check.
   - Nginx headers and SPA fallback.
   - `/version.json` verification.
   - Rollback rehearsal.
   - Supabase RLS review after every schema change.

## P3 - Later

1. Restaurant add/edit from the platform operator panel.
2. Staff deactivation and role transfer flow.
3. Better onboarding copy for non-technical restaurant users.
4. More detailed revenue, product, and hourly trend reports.
5. Mobile-first polish for cashier, kitchen, and courier screens.

