CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS regions (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  best_window TEXT NOT NULL,
  gateways TEXT NOT NULL,
  spotlight TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS destinations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  region TEXT NOT NULL,
  category TEXT NOT NULL,
  popularity TEXT NOT NULL CHECK (popularity IN ('popular', 'hidden-gem')),
  tag TEXT NOT NULL,
  season TEXT NOT NULL,
  crowd TEXT NOT NULL CHECK (crowd IN ('Low', 'Moderate', 'High')),
  hours REAL NOT NULL,
  img TEXT NOT NULL,
  summary TEXT NOT NULL,
  history_detail TEXT NOT NULL,
  timeline_json TEXT NOT NULL,
  highlights_json TEXT NOT NULL,
  airport TEXT NOT NULL,
  rail TEXT NOT NULL,
  how_to_reach TEXT NOT NULL,
  nearby_json TEXT NOT NULL,
  coords TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  fees TEXT NOT NULL,
  timings TEXT NOT NULL,
  closed_on TEXT NOT NULL,
  best_time_of_day TEXT NOT NULL,
  booking_tip TEXT NOT NULL,
  dress_code TEXT NOT NULL,
  photography TEXT NOT NULL,
  etiquette TEXT NOT NULL,
  entry_tips_json TEXT NOT NULL,
  accessibility TEXT NOT NULL,
  stay_area_tip TEXT,
  cuisine TEXT NOT NULL,
  dishes_json TEXT NOT NULL,
  food_spots TEXT NOT NULL,
  audio_text TEXT NOT NULL,
  fun_fact TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_destinations_region ON destinations(region);
CREATE INDEX IF NOT EXISTS idx_destinations_category ON destinations(category);
CREATE INDEX IF NOT EXISTS idx_destinations_popularity ON destinations(popularity);
CREATE INDEX IF NOT EXISTS idx_destinations_crowd ON destinations(crowd);

CREATE TABLE IF NOT EXISTS map_pins (
  site_id TEXT PRIMARY KEY REFERENCES destinations(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  cx REAL NOT NULL,
  cy REAL NOT NULL,
  label_x REAL NOT NULL,
  label_y REAL NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS stays (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  area TEXT NOT NULL,
  region TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('Budget', 'Mid-Range', 'Heritage')),
  price INTEGER NOT NULL,
  distance TEXT NOT NULL,
  rating REAL NOT NULL,
  near_site TEXT NOT NULL,
  best_for TEXT NOT NULL,
  amenities_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_stays_region ON stays(region);
CREATE INDEX IF NOT EXISTS idx_stays_tier ON stays(tier);

CREATE TABLE IF NOT EXISTS stay_destinations (
  stay_id TEXT NOT NULL REFERENCES stays(id) ON DELETE CASCADE,
  site_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  PRIMARY KEY (stay_id, site_id)
);

CREATE INDEX IF NOT EXISTS idx_stay_destinations_site ON stay_destinations(site_id);

CREATE TABLE IF NOT EXISTS packing_items (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  short_label TEXT NOT NULL,
  category TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  lang TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'hi', 'mr', 'ta', 'fr')),
  travelers INTEGER NOT NULL DEFAULT 4 CHECK (travelers BETWEEN 1 AND 10),
  planner_tier TEXT NOT NULL DEFAULT 'Mid-Range' CHECK (planner_tier IN ('Budget', 'Mid-Range', 'Heritage')),
  saved_stay_id TEXT REFERENCES stays(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_favorites (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  site_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, site_id)
);

CREATE TABLE IF NOT EXISTS workspace_itinerary_slots (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 3),
  slot TEXT NOT NULL CHECK (slot IN ('Morning', 'Afternoon', 'Evening')),
  site_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, day, slot)
);

CREATE TABLE IF NOT EXISTS workspace_packing_state (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES packing_items(id) ON DELETE CASCADE,
  checked INTEGER NOT NULL DEFAULT 0 CHECK (checked IN (0, 1)),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, item_id)
);
