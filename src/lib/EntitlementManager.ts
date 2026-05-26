import db from './db.js';
import { auth } from './FirebaseDb.js';

export type NormalizedPurchaseEvent = {
  provider: 'hotmart' | 'kiwify' | 'manual' | 'admin';
  eventType:
    | 'purchase_approved'
    | 'purchase_refunded'
    | 'purchase_chargeback'
    | 'subscription_active'
    | 'subscription_cancelled'
    | 'subscription_renewed'
    | 'unknown';
  externalEventId: string;
  externalTransactionId?: string;
  externalOrderId?: string;
  buyer?: {
    email: string;
    name?: string;
  };
  product?: {
    externalProductId: string;
    name?: string;
  };
  rawPayload: unknown;
};

export class EntitlementManager {
  static async processEvent(event: NormalizedPurchaseEvent) {
    // 1. Save event for audit
    const eventId = Math.random().toString(36).substr(2, 9);
    const buyerEmail = event.buyer?.email || 'unknown';
    db.prepare(`
        INSERT INTO purchase_events (id, provider, event_type, external_transaction_id, buyer_email, raw_payload)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(eventId, event.provider, event.eventType, event.externalTransactionId || null, buyerEmail, JSON.stringify(event.rawPayload));

    // 2. Find commercial product
    if (!event.product?.externalProductId) {
        console.warn(`No product found for ${event.provider}`);
        return;
    }
    const mapping = db.prepare(`
        SELECT commercial_product_id FROM external_product_mappings
        WHERE provider = ? AND external_product_id = ?
    `).get(event.provider, event.product.externalProductId) as { commercial_product_id: string } | undefined;

    if (!mapping) {
        console.warn(`No mapping found for ${event.provider}:${event.product.externalProductId}`);
        return;
    }

    // 3. Find User UID
    let adultUserId = buyerEmail; // Fallback
    try {
        if (event.buyer?.email) {
            const user = await auth.getUserByEmail(event.buyer.email);
            adultUserId = user.uid;
        }
    } catch (e) {
        console.log(`User not found for ${buyerEmail}, using email as adult_user_id`);
    }

    // 4. Update Entitlement
    if (['purchase_approved', 'subscription_active', 'subscription_renewed'].includes(event.eventType)) {
        const entitlementId = Math.random().toString(36).substr(2, 9);
        db.prepare(`
            INSERT INTO user_entitlements (id, adult_user_id, commercial_product_id, entitlement_type, source_provider, source_transaction_id, status)
            VALUES (?, ?, ?, ?, ?, ?, 'active')
        `).run(entitlementId, adultUserId, mapping.commercial_product_id, 'single_story', event.provider, event.externalTransactionId || null);
    } else if (['purchase_refunded', 'purchase_chargeback', 'subscription_cancelled'].includes(event.eventType)) {
        db.prepare('UPDATE user_entitlements SET status = ? WHERE source_transaction_id = ?').run(event.eventType === 'purchase_refunded' ? 'refunded' : 'cancelled', event.externalTransactionId);
    }
  }
}
