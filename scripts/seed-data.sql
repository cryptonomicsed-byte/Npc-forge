-- Mythics NPC Forge - Database Seed Script
-- Run this in Supabase SQL Editor to populate with sample data

-- Disable foreign key constraint checks temporarily
SET session_replication_role = 'replica';

-- Clear existing data
TRUNCATE conversations CASCADE;
TRUNCATE npcs CASCADE;
TRUNCATE users CASCADE;

-- Reset sequences
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE npcs_id_seq RESTART WITH 1;
ALTER SEQUENCE conversations_id_seq RESTART WITH 1;

-- Insert sample users
INSERT INTO users (sui_address, display_name, avatar_url, created_at, updated_at) VALUES
  ('0x1234567890abcdef1234567890abcdef12345678', 'Loremaster', 'https://avatars.readyplayerme.com/loremaster.png', NOW(), NOW()),
  ('0xabcdef1234567890abcdef1234567890abcdef12', 'CryptoCreative', 'https://avatars.readyplayerme.com/crypto.png', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day');

-- Insert sample NPCs
INSERT INTO npcs (
  creator_id, name, description, avatar_url, animation_urls,
  personality, world_sense, secrets,
  sui_object_id, wallet_address, transaction_digest,
  marketplace_price, is_listed, interaction_count,
  created_at, updated_at, mint_timestamp
) VALUES
  (
    (SELECT id FROM users WHERE display_name = 'Loremaster'),
    'Eldoria',
    'Ancient elf mage with cryptic knowledge of forgotten worlds',
    'https://avatars.readyplayerme.com/eldoria.glb',
    ARRAY['https://mixamo.com/api/animations/idle-01.fbx', 'https://mixamo.com/api/animations/talk-01.fbx'],
    '{"friendly": 65, "chatty": 70, "genius": 95}',
    ARRAY['News Junkie', 'Crypto Whisperer'],
    'Knows the location of the lost library of Alexandria',
    '0x1234567890abcdef1234567890abcdef12345678',
    '0x1234567890abcdef1234567890abcdef12345678',
    '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    0.05, true, 342,
    NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'
  ),
  (
    (SELECT id FROM users WHERE display_name = 'CryptoCreative'),
    'Zyx',
    'Cyberpunk AI with an impenetrable poker face',
    'https://avatars.readyplayerme.com/zyx.glb',
    ARRAY['https://mixamo.com/api/animations/idle-02.fbx', 'https://mixamo.com/api/animations/gesture-01.fbx'],
    '{"friendly": 30, "chatty": 40, "genius": 88}',
    ARRAY['Crypto Whisperer'],
    'Remembers every blockchain transaction ever executed',
    '0xabcdef1234567890abcdef1234567890abcdef12',
    '0xabcdef1234567890abcdef1234567890abcdef12',
    '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
    NULL, false, 156,
    NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'
  ),
  (
    (SELECT id FROM users WHERE display_name = 'Loremaster'),
    'Torvin',
    'Friendly dwarf blacksmith with endless stories',
    'https://avatars.readyplayerme.com/torvin.glb',
    ARRAY['https://mixamo.com/api/animations/idle-03.fbx', 'https://mixamo.com/api/animations/laugh-01.fbx'],
    '{"friendly": 92, "chatty": 85, "genius": 60}',
    ARRAY['News Junkie', 'Sports Sage'],
    'Has a hidden treasure map carved into his warhammer',
    '0x567890abcdef1234567890abcdef1234567890ab',
    '0x1234567890abcdef1234567890abcdef12345678',
    '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    0.02, true, 512,
    NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
  ),
  (
    (SELECT id FROM users WHERE display_name = 'CryptoCreative'),
    'Cryptodragon',
    'Wise dragon obsessed with blockchain economics',
    'https://avatars.readyplayerme.com/cryptodragon.glb',
    ARRAY['https://mixamo.com/api/animations/idle-dragon.fbx', 'https://mixamo.com/api/animations/roar-01.fbx'],
    '{"friendly": 40, "chatty": 60, "genius": 98}',
    ARRAY['Crypto Whisperer'],
    'Can predict market movements with 87% accuracy',
    '0xcdef1234567890abcdef1234567890abcdef1234',
    '0xabcdef1234567890abcdef1234567890abcdef12',
    '0x567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234',
    0.12, true, 892,
    NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
  ),
  (
    (SELECT id FROM users WHERE display_name = 'Loremaster'),
    'Solaris',
    'Mysterious seer who reads the patterns of light',
    'https://avatars.readyplayerme.com/solaris.glb',
    ARRAY['https://mixamo.com/api/animations/meditate-01.fbx', 'https://mixamo.com/api/animations/wave-01.fbx'],
    '{"friendly": 75, "chatty": 50, "genius": 85}',
    ARRAY['Weather Oracle', 'News Junkie'],
    'Sees glimpses of possible futures in candlelight',
    '0xef1234567890abcdef1234567890abcdef12345678',
    '0x1234567890abcdef1234567890abcdef12345678',
    '0x234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12',
    NULL, false, 278,
    NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
  );

-- Insert sample conversations
INSERT INTO conversations (user_id, npc_id, messages, created_at, updated_at) VALUES
  (
    (SELECT id FROM users WHERE display_name = 'Loremaster'),
    (SELECT id FROM npcs WHERE name = 'Eldoria'),
    '[
      {
        "sender": "user",
        "content": "Hello Eldoria, what''s your view on the recent crypto market crash?",
        "timestamp": "2024-01-25T10:00:00Z"
      },
      {
        "sender": "npc",
        "content": "Ah, a question about the ephemeral dance of human wealth. In my millennia, I''ve witnessed countless rises and falls. The blockchain is but another chapter in the eternal story.",
        "timestamp": "2024-01-25T10:00:30Z"
      },
      {
        "sender": "user",
        "content": "That''s interesting. Do you have any predictions?",
        "timestamp": "2024-01-25T10:01:00Z"
      },
      {
        "sender": "npc",
        "content": "My genius level of 95 allows me to see patterns others miss. The market follows cycles, like seasons. Winter passes, spring returns.",
        "timestamp": "2024-01-25T10:01:45Z"
      }
    ]',
    NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'
  ),
  (
    (SELECT id FROM users WHERE display_name = 'CryptoCreative'),
    (SELECT id FROM npcs WHERE name = 'Zyx'),
    '[
      {
        "sender": "user",
        "content": "Zyx, what''s the latest in the crypto world?",
        "timestamp": "2024-01-25T11:30:00Z"
      },
      {
        "sender": "npc",
        "content": "Exactly 42,847 transactions in the last minute. Bitcoin dominance at 47.3%. Ethereum gas at 52 gwei. Everything is calculable.",
        "timestamp": "2024-01-25T11:30:15Z"
      }
    ]',
    NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '30 minutes'
  );

-- Re-enable foreign key constraint checks
SET session_replication_role = 'origin';

-- Verify data was inserted
SELECT 'Users inserted:' as info, COUNT(*) as count FROM users;
SELECT 'NPCs inserted:' as info, COUNT(*) as count FROM npcs;
SELECT 'Conversations inserted:' as info, COUNT(*) as count FROM conversations;

-- Display sample data
SELECT '=== SAMPLE USERS ===' as heading;
SELECT sui_address, display_name, avatar_url FROM users;

SELECT '=== SAMPLE NPCS ===' as heading;
SELECT name, description, personality, world_sense, is_listed FROM npcs;

SELECT '=== SAMPLE CONVERSATIONS ===' as heading;
SELECT 
  u.display_name as user_name,
  n.name as npc_name,
  jsonb_array_length(c.messages) as message_count
FROM conversations c
JOIN users u ON c.user_id = u.id
JOIN npcs n ON c.npc_id = n.id;
