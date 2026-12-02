-- StorePulse Sample Stores & Ratings Seed (SQL)
-- Note: Demo user accounts with bcrypt-hashed passwords are created by
-- backend/scripts/seed.js (which also runs or ensures these stores and ratings).
-- This SQL file is repeatable and idempotent when demo users already exist.

-- Insert 3 registered stores (1 per store owner; Harbor View Artisan Coffee Roasters has 0 ratings)
INSERT INTO stores (name, email, address, owner_id)
SELECT
    v.name,
    v.email,
    v.address,
    u.id
FROM (
    VALUES
        (
            'Green Valley Fresh Organic Market',
            'contact@greenvalleymarket.example',
            '142 Orchard Lane, Suite 100, Austin, TX 78701',
            'owner@storepulse.example'
        ),
        (
            'Metro Tech Electronics Superstore',
            'support@metrotechstore.example',
            '880 Innovation Boulevard, Floor 2, Seattle, WA 98101',
            'owner2@storepulse.example'
        ),
        (
            'Harbor View Artisan Coffee Roasters',
            'hello@harborviewcoffee.example',
            '25 Pier Plaza, Waterfront District, Portland, OR 97204',
            'owner3@storepulse.example'
        )
) AS v(name, email, address, owner_email)
JOIN users u ON u.email = v.owner_email
WHERE u.role = 'STORE_OWNER'
ON CONFLICT (owner_id) DO NOTHING;

-- Insert valid sample ratings for the first two stores (leaving store 3 unrated)
INSERT INTO ratings (user_id, store_id, rating)
SELECT
    u.id,
    s.id,
    v.rating
FROM (
    VALUES
        ('user@storepulse.example', 'owner@storepulse.example', 5),
        ('user2@storepulse.example', 'owner@storepulse.example', 4),
        ('user3@storepulse.example', 'owner@storepulse.example', 5),
        ('user4@storepulse.example', 'owner@storepulse.example', 3),
        ('user@storepulse.example', 'owner2@storepulse.example', 4),
        ('user2@storepulse.example', 'owner2@storepulse.example', 5),
        ('user5@storepulse.example', 'owner2@storepulse.example', 4)
) AS v(user_email, owner_email, rating)
JOIN users u ON u.email = v.user_email
JOIN users ou ON ou.email = v.owner_email
JOIN stores s ON s.owner_id = ou.id
WHERE u.role = 'USER'
ON CONFLICT (user_id, store_id) DO NOTHING;
