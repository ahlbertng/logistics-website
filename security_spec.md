# DHL Global Logistics Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: A user document in `/users/{userId}` can only be created with `uid == request.auth.uid`, `role == 'customer'`, and `status == 'active'` unless performed by an admin.
2. **Privilege Isolation**: Admin and Operator roles are verified exclusively via `/admins/{uid}`, `/operators/{uid}`, or the verified bootstrapped admin email (`albertogheneobruche@gmail.com`). Users cannot elevate their own role.
3. **PII Isolation**: User emails, shipment shipper/recipient contact details (`/shipments/{id}/private/contacts`), and tracking alert emails (`/shipments/{id}/notifications/{notificationId}`) are strictly restricted on reads to the authorized owner or verified logistics staff/admins.
4. **Master Gate Sync**: Shipment milestones (`/shipments/{shipmentId}/milestones/{milestoneId}`) and email alert subscriptions (`/shipments/{shipmentId}/notifications/{notificationId}`) cannot exist without a valid parent `/shipments/{shipmentId}` document (`exists(...)`).
5. **Terminal State Locking**: Once a shipment reaches `status == 'delivered'`, non-admin users cannot mutate the shipment status or milestones.
6. **Temporal Integrity**: `createdAt` and `updatedAt` timestamps must match `request.time`. `createdAt` and `ownerId` are immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation (Create)**: Customer creates `/users/{uid}` with `role: "admin"`. Expected: `PERMISSION_DENIED`.
2. **Self-Role Escalation (Update)**: Customer updates `/users/{uid}` changing `role` from `"customer"` to `"operator"`. Expected: `PERMISSION_DENIED`.
3. **Shadow Ghost Field**: User sends `{ ...validShipment, isVerifiedOverride: true }` on create/update. Expected: `PERMISSION_DENIED`.
4. **Email Spoofing**: Unverified token (`email_verified: false`) claiming `albertogheneobruche@gmail.com` attempts admin write. Expected: `PERMISSION_DENIED`.
5. **Cross-User PII Read**: Authenticated customer A attempts `get` on `/users/{customerB}` or `/shipments/{bId}/private/contacts`. Expected: `PERMISSION_DENIED`.
6. **Blanket User List Scrape**: Customer attempts `list` on `/users` without `uid == request.auth.uid` filter. Expected: `PERMISSION_DENIED`.
7. **Orphan Milestone Write**: Attacker creates `/shipments/NON_EXISTENT/milestones/m1`. Expected: `PERMISSION_DENIED`.
8. **ID Poisoning**: Attacker writes `/shipments/a..$$..1500chars`. Expected: `PERMISSION_DENIED`.
9. **Terminal State Override**: Customer/non-staff attempts to revert a `delivered` shipment back to `in_transit`. Expected: `PERMISSION_DENIED`.
10. **Fake Client Timestamp**: Client supplies `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()`. Expected: `PERMISSION_DENIED`.
11. **Inventory Sabotage**: Customer attempts to delete or decrement `/inventory/{skuId}`. Expected: `PERMISSION_DENIED`.
12. **Unauthorized Advisory Tampering**: Non-admin attempts to modify `/siteConfig/global` or `/advisories/{id}`. Expected: `PERMISSION_DENIED`.
