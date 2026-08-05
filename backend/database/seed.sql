-- =====================================================================
-- CloudNotes — Seed Data
-- Creates an admin and a demo user with sample folders, tags, notes,
-- shares, notifications and activity.
-- NOTE: passwords are bcrypt hashes of "password".
-- =====================================================================

USE `cloudnotes`;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `activity_logs`;
TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `note_tags`;
TRUNCATE TABLE `favorites`;
TRUNCATE TABLE `shared_notes`;
TRUNCATE TABLE `media`;
TRUNCATE TABLE `notes`;
TRUNCATE TABLE `tags`;
TRUNCATE TABLE `folders`;
TRUNCATE TABLE `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- passwords: "password"
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `bio`, `is_active`, `created_at`) VALUES
(1, 'CloudNotes Admin',  'admin@cloudnotes.test', '$2y$10$RL56xv5wWGRCMykVI38MV.QaY0wJoaf6XMz/U/iyz1P9XFf6bnxzm', 'admin', 'Platform administrator.', 1, NOW()),
(2, 'Alice Demo',        'demo@cloudnotes.test',  '$2y$10$RL56xv5wWGRCMykVI38MV.QaY0wJoaf6XMz/U/iyz1P9XFf6bnxzm', 'user',  'Loves building products.',  1, NOW()),
(3, 'Bob Reviewer',      'bob@cloudnotes.test',  '$2y$10$RL56xv5wWGRCMykVI38MV.QaY0wJoaf6XMz/U/iyz1P9XFf6bnxzm', 'user',  'Notes and reviews.',        1, NOW());

-- Folders (Alice: 2 parents + 1 nested child; Bob: 1)
INSERT INTO `folders` (`id`, `user_id`, `parent_id`, `name`, `color`, `created_at`) VALUES
(1, 2, NULL, 'Work',     '#6366f1', NOW() - INTERVAL 30 DAY),
(2, 2, NULL, 'Personal', '#f59e0b', NOW() - INTERVAL 25 DAY),
(3, 2, 1,    'Ideas',    '#10b981', NOW() - INTERVAL 20 DAY),
(4, 3, NULL, 'Reviews',  '#ef4444', NOW() - INTERVAL 10 DAY);

-- Tags (Alice)
INSERT INTO `tags` (`id`, `user_id`, `name`, `color`, `created_at`) VALUES
(1, 2, 'important', '#ef4444', NOW()),
(2, 2, 'idea',      '#6366f1', NOW()),
(3, 2, 'todo',      '#f59e0b', NOW());

-- Notes (Alice + Bob)
INSERT INTO `notes`
(`id`, `user_id`, `folder_id`, `title`, `content`, `rich_text`, `color`, `priority`, `is_archived`, `is_pinned`, `is_favorite`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 'Q3 Roadmap', 'Plan the Q3 features: sharing, dark mode and mobile app.', '<h2>Q3 Roadmap</h2><p>Plan the <strong>Q3</strong> features: sharing, dark mode and mobile app.</p>', '#eef2ff', 'high', 0, 1, 1, NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 1 HOUR),
(2, 2, 3, 'Product Idea: Gamified Habits', 'Turn habit tracking into a game with streaks, badges and friends.', '<h2>Product Idea</h2><p>Turn habit tracking into a game with <em>streaks</em>, <em>badges</em> and friends.</p>', '#ecfdf5', 'medium', 0, 0, 0, NOW() - INTERVAL 8 DAY, NOW() - INTERVAL 2 DAY),
(3, 2, NULL, 'Grocery List', 'Oat milk, espresso beans, avocados, sourdough, basil.', '<h2>Grocery List</h2><ul><li>Oat milk</li><li>Espresso beans</li><li>Avocados</li><li>Sourdough</li><li>Basil</li></ul>', '#fffbeb', 'low', 0, 0, 0, NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 5 DAY),
(4, 2, NULL, 'Archived: Old Notes', 'This note is archived and can be restored anytime.', '<p>This note is <strong>archived</strong> and can be restored anytime.</p>', '#f1f5f9', 'medium', 1, 0, 0, NOW() - INTERVAL 20 DAY, NOW() - INTERVAL 15 DAY),
(5, 3, 4, 'Review: CloudNotes', 'Loving the clean UI. Great search and folder nesting.', '<p>Loving the clean UI. Great <em>search</em> and folder nesting.</p>', '#fef2f2', 'high', 0, 1, 1, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 6 HOUR);

-- note_tags
INSERT INTO `note_tags` (`note_id`, `tag_id`, `created_at`) VALUES
(1, 1, NOW()), (1, 3, NOW()),
(2, 2, NOW()), (2, 3, NOW());

-- favorites audit
INSERT INTO `favorites` (`user_id`, `note_id`, `created_at`) VALUES
(2, 1, NOW()), (3, 5, NOW());

-- shared_notes (Alice shares with Bob, edit permission)
INSERT INTO `shared_notes` (`id`, `note_id`, `owner_id`, `user_id`, `permission`, `status`, `created_at`) VALUES
(1, 1, 2, 3, 'edit', 'accepted', NOW() - INTERVAL 1 DAY);

-- notifications (Bob receives a share notification)
INSERT INTO `notifications` (`user_id`, `type`, `title`, `message`, `reference_id`, `is_read`, `created_at`) VALUES
(3, 'share', 'Alice shared a note with you', 'Alice shared "Q3 Roadmap" with you.', 1, 0, NOW() - INTERVAL 1 DAY),
(2, 'system', 'Welcome to CloudNotes', 'Your account is ready. Create your first note!', NULL, 1, NOW() - INTERVAL 12 DAY);

-- activity_logs
INSERT INTO `activity_logs` (`user_id`, `action`, `entity_type`, `entity_id`, `details`, `ip_address`, `created_at`) VALUES
(2, 'auth.register',    'auth',   NULL, JSON_OBJECT('email','demo@cloudnotes.test'), '127.0.0.1', NOW() - INTERVAL 12 DAY),
(2, 'note.created',     'note',   1,     JSON_OBJECT('title','Q3 Roadmap'),           '127.0.0.1', NOW() - INTERVAL 12 DAY),
(2, 'note.created',     'note',   2,     JSON_OBJECT('title','Product Idea: Gamified Habits'), '127.0.0.1', NOW() - INTERVAL 8 DAY),
(2, 'note.updated',     'note',   1,     JSON_OBJECT('pinned', true),                 '127.0.0.1', NOW() - INTERVAL 1 HOUR),
(3, 'auth.register',    'auth',   NULL, JSON_OBJECT('email','bob@cloudnotes.test'),  '127.0.0.1', NOW() - INTERVAL 10 DAY),
(3, 'note.created',     'note',   5,     JSON_OBJECT('title','Review: CloudNotes'),   '127.0.0.1', NOW() - INTERVAL 3 DAY);
