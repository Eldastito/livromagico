import db from './db.js';

export async function canAdultAccessStory(adultUserId: string, storyId: string): Promise<boolean> {
    // 1. Check direct purchase
    const directEntitlement = db.prepare(`
        SELECT 1 FROM user_entitlements 
        WHERE adult_user_id = ? AND story_id = ? AND status = 'active'
    `).get(adultUserId, storyId);
    if (directEntitlement) return true;

    // 2. Check collection purchase
    const collectionEntitlement = db.prepare(`
        SELECT 1 FROM user_entitlements ue
        JOIN story_category_items sci ON ue.category_id = sci.category_id
        WHERE ue.adult_user_id = ? AND sci.story_id = ? AND ue.status = 'active'
    `).get(adultUserId, storyId);
    if (collectionEntitlement) return true;

    // 3. Check all_access / subscription (future)
    const subscriptionEntitlement = db.prepare(`
        SELECT 1 FROM user_entitlements
        WHERE adult_user_id = ? AND entitlement_type = 'subscription_all_access' AND status = 'active'
    `).get(adultUserId);
    if (subscriptionEntitlement) return true;

    return false;
}

export async function canChildAccessStory(childProfileId: string, storyId: string): Promise<boolean> {
    // Get corresponding adult
    const child = db.prepare('SELECT adult_user_id FROM child_profiles WHERE id = ?').get(childProfileId) as { adult_user_id: string } | undefined;
    if (!child) return false;

    return await canAdultAccessStory(child.adult_user_id, storyId);
}
